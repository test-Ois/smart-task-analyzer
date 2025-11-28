from datetime import date, datetime
from typing import Tuple, Dict, List

def parse_date(d):
    if not d:
        return None
    if isinstance(d, date):
        return d
    try:
        return datetime.strptime(d, "%Y-%m-%d").date()
    except Exception:
        return None

def detect_circular(deps_map: Dict[int, List[int]]) -> bool:
    visited = set()
    stack = set()

    def dfs(node):
        if node in stack:
            return True
        if node in visited:
            return False
        visited.add(node)
        stack.add(node)
        for nb in deps_map.get(node, []):
            if dfs(nb):
                return True
        stack.remove(node)
        return False

    for n in list(deps_map.keys()):
        if dfs(n):
            return True
    return False

def calculate_score(task: dict, today: date = None) -> Tuple[float, str]:
    """Return (score, explanation)"""
    if today is None:
        today = date.today()

    title = task.get("title", "untitled")
    importance = int(task.get("importance", 5) or 5)
    importance = max(1, min(10, importance))

    estimated = float(task.get("estimated_hours", 1) or 1)
    estimated = max(0.1, estimated)

    due_date = parse_date(task.get("due_date"))
    if due_date is None:
        days_left = 999
    else:
        days_left = (due_date - today).days

    # Urgency weight
    if days_left < 0:
        urgency = 25
        urgency_text = "Overdue"
    elif days_left == 0:
        urgency = 15
        urgency_text = "Due today"
    elif days_left <= 3:
        urgency = 10
        urgency_text = "Due soon"
    elif days_left <= 7:
        urgency = 7
        urgency_text = "Due this week"
    else:
        urgency = 4
        urgency_text = "Not urgent"

    # Dependencies weight (each dependency that this task blocks gives weight)
    dep_count = len(task.get("dependencies") or [])
    dep_weight = dep_count * 3

    # Effort penalty: higher hours reduce priority
    effort_penalty = estimated * 0.6

    # Base importance weight
    importance_weight = importance * 2.0

    score = importance_weight + urgency + dep_weight - effort_penalty
    score = round(float(score), 2)

    explanation_parts = [urgency_text]
    if dep_count:
        explanation_parts.append(f"Blocks {dep_count} task(s)")
    if estimated <= 1.0:
        explanation_parts.append("Quick win")
    explanation_parts.append(f"Importance {importance}")
    explanation = "; ".join(explanation_parts)

    return score, explanation

def analyze_tasks_list(tasks: List[dict], strategy: str = "smart") -> List[dict]:
    """Strategy options: 'smart' (default), 'fast', 'impact', 'deadline'"""
    # compute scores or transformed priorities based on strategy
    analyzed = []
    today = date.today()
    for t in tasks:
        # ensure fields exist defaults
        t_copy = t.copy()
        score, explanation = calculate_score(t_copy, today=today)
        t_copy["score"] = score
        t_copy["explanation"] = explanation
        analyzed.append(t_copy)

    if strategy == "fast":
        # prioritize lower estimated_hours (quick wins)
        analyzed.sort(key=lambda x: (x.get("estimated_hours", 999), -x.get("importance", 0)))
    elif strategy == "impact":
        # prioritize importance
        analyzed.sort(key=lambda x: (-x.get("importance", 0), x.get("estimated_hours", 999)))
    elif strategy == "deadline":
        # prioritize urgency (we derived urgency into score; to be safe, sort by due_date proximity)
        def due_key(x):
            d = parse_date(x.get("due_date"))
            if not d:
                return 9999
            return (d - today).days
        analyzed.sort(key=lambda x: (due_key(x), -x.get("importance", 0)))
    else:
        # 'smart' uses calculated score (higher first)
        analyzed.sort(key=lambda x: x.get("score", 0), reverse=True)

    return analyzed
