import json
import unittest
from unittest.mock import patch

from app.main import visualize
from app.schemas import VisualizeRequest


class VisualizerTests(unittest.TestCase):
    @patch("app.main.generate")
    def test_normalizes_lines_and_ignores_invalid_items(self, generate):
        generate.return_value = json.dumps({
            "steps": [
                {"line": 99, "title": "Finish", "description": "Complete the trace."},
                None,
                {"line": "not-a-line", "title": "Invalid", "description": "Skip this."},
            ]
        })

        response = visualize(VisualizeRequest(code="x = 1\nprint(x)"), authorization=None)

        self.assertEqual(len(response.steps), 1)
        self.assertEqual(response.steps[0].line, 2)

    @patch("app.main.generate")
    def test_falls_back_to_nonempty_source_lines_for_invalid_json(self, generate):
        generate.return_value = "not valid JSON"

        response = visualize(VisualizeRequest(code="# comment\n\nSELECT 1;"), authorization=None)

        self.assertEqual(response.model, "local-line-trace")
        self.assertEqual([step.line for step in response.steps], [3])
        self.assertEqual(response.steps[0].description, "SELECT 1;")


if __name__ == "__main__":
    unittest.main()
