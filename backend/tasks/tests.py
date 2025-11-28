from django.test import TestCase
from .scoring import calculate_score, detect_circular, analyze_tasks_list

class ScoringSimpleTests(TestCase):
    def test_overdue_detected(self):
        t = {"title":"A","due_date":"2000-01-01","estimated_hours":1,"importance":5,"dependencies":[]}
        score, explanation = calculate_score(t)
        self.assertIn("Overdue", explanation)

    def test_quick_win_and_score(self):
        t = {"title":"Quick","due_date":"2099-01-01","estimated_hours":0.5,"importance":6,"dependencies":[]}
        score, explanation = calculate_score(t)
        self.assertTrue(score > 0)
        self.assertIn("Quick win", explanation)

    def test_circular_detection(self):
        deps_map = {1:[2], 2:[3], 3:[1]}
        self.assertTrue(detect_circular(deps_map))

def test_missing_due_date():
    t = {"title":"X","estimated_hours":1,"importance":5,"dependencies":[]}
    score, explanation = calculate_score(t)
    assert isinstance(score, float)

def test_strategy_fast_orders_by_effort():
    arr = [
      {"id":1,"title":"A","estimated_hours":5,"importance":1,"due_date":"2099-01-01"},
      {"id":2,"title":"B","estimated_hours":0.5,"importance":1,"due_date":"2099-01-01"}
    ]
    out = analyze_tasks_list(arr, strategy='fast')
    assert out[0]['id']==2
