from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .serializers import TaskInputSerializer
from .scoring import analyze_tasks_list, detect_circular

# POST /api/tasks/analyze/
@api_view(['POST'])
def analyze_tasks(request):
    """
    Accepts JSON body:
      { "tasks": [ ... ], "strategy": "smart" }
    Returns:
      { "tasks": [ ... with score & explanation ... ] }
    """
    data = request.data
    tasks = data.get('tasks', None)
    strategy = data.get('strategy', 'smart')

    if tasks is None:
        return Response({"error": "Please provide 'tasks' list in request body."},
                        status=status.HTTP_400_BAD_REQUEST)

    # Validate each task
    validated_tasks = []
    for t in tasks:
        s = TaskInputSerializer(data=t)
        if not s.is_valid():
            return Response({"error": "Invalid task data", "details": s.errors, "task": t},
                            status=status.HTTP_400_BAD_REQUEST)
        validated_tasks.append(s.validated_data)

    # Build deps map for circular check
    deps_map = {}
    for idx, t in enumerate(validated_tasks):
        tid = t.get('id', None)
        if tid is None:
            tid = idx + 1
            t['id'] = tid
        deps_map[tid] = t.get('dependencies', []) or []

    if detect_circular(deps_map):
        return Response({"error": "Circular dependency detected"}, status=status.HTTP_400_BAD_REQUEST)

    analyzed = analyze_tasks_list(validated_tasks, strategy=strategy)
    return Response({"tasks": analyzed})


# GET or POST /api/tasks/suggest/  (returns top 3)
@api_view(['GET', 'POST'])
def suggest_tasks(request):
    """
    POST: body { "tasks": [...], "strategy": "smart" }
    GET: url ?tasks=[JSON_ARRAY] & optional ?strategy=...
    """
    if request.method == 'POST':
        tasks = request.data.get('tasks', None)
        strategy = request.data.get('strategy', 'smart')
    else:
        import json
        tasks_param = request.GET.get('tasks', None)
        strategy = request.GET.get('strategy', 'smart')
        if not tasks_param:
            return Response({"error": "Provide tasks in POST body or 'tasks' query param for GET."},
                            status=status.HTTP_400_BAD_REQUEST)
        try:
            tasks = json.loads(tasks_param)
        except Exception:
            return Response({"error": "Invalid JSON in 'tasks' query param."},
                            status=status.HTTP_400_BAD_REQUEST)

    if tasks is None:
        return Response({"error": "Please provide 'tasks' list in request."},
                        status=status.HTTP_400_BAD_REQUEST)

    # Validate tasks
    validated_tasks = []
    for t in tasks:
        s = TaskInputSerializer(data=t)
        if not s.is_valid():
            return Response({"error": "Invalid task data", "details": s.errors, "task": t},
                            status=status.HTTP_400_BAD_REQUEST)
        validated_tasks.append(s.validated_data)

    # Build deps map
    deps_map = {}
    for idx, t in enumerate(validated_tasks):
        tid = t.get('id', None)
        if tid is None:
            tid = idx + 1
            t['id'] = tid
        deps_map[tid] = t.get('dependencies', []) or []

    if detect_circular(deps_map):
        return Response({"error": "Circular dependency detected"}, status=status.HTTP_400_BAD_REQUEST)

    analyzed = analyze_tasks_list(validated_tasks, strategy=strategy)
    top3 = analyzed[:3]
    return Response({"suggestions": top3})
