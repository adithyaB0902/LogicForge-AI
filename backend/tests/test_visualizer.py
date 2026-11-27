import json
import unittest
from unittest.mock import patch

from fastapi import HTTPException

from app.main import visualize, visualize_dsa
from app.schemas import DsaWalkthroughRequest, VisualizeRequest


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

    @patch("app.main.generate")
    def test_creates_structured_dsa_walkthrough(self, generate):
        generate.return_value = json.dumps({
            "summary": "Use a hash map to track complements.",
            "approach": "Scan once and look up each complement.",
            "time_complexity": "O(n)",
            "space_complexity": "O(n)",
            "data_structures": ["Hash map"],
            "steps": [
                {"title": "Initialize", "description": "Create an empty map.", "state": "map = {}"},
                {"title": "Scan", "description": "Check the complement.", "state": "value = 4"},
            ],
        })

        response = visualize_dsa(
            DsaWalkthroughRequest(question="Explain two sum", input_data="[2, 4]"),
            authorization=None,
        )

        self.assertEqual(response.time_complexity, "O(n)")
        self.assertEqual(response.data_structures, ["Hash map"])
        self.assertEqual(len(response.steps), 2)

    @patch("app.main.generate")
    def test_rejects_malformed_dsa_walkthrough(self, generate):
        generate.return_value = "not valid JSON"

        with self.assertRaises(HTTPException) as raised:
            visualize_dsa(DsaWalkthroughRequest(question="Explain two sum"), authorization=None)

        self.assertEqual(raised.exception.status_code, 502)


if __name__ == "__main__":
    unittest.main()
