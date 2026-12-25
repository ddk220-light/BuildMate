"""Focused checks: visible choices survive replay and target labels stay outside input."""
import json
import unittest
from prepare_choices import make_case, public_message


class ChoiceReplayTests(unittest.TestCase):
    def setUp(self):
        self.offer = {
            'role': 'assistant', 'content': 'Choose or add context.',
            'reference': {'action': 'offer_options', 'must_cover': ['hidden grading note'],
                          'evidence_card_ids': ['T07'], 'catalog_sku_ids': ['1', '2', '3'],
                          'selected_sku_ids': [], 'options': [
                              {'id': key, 'sku_id': str(i), 'product_name': f'Board {key}',
                               'tradeoff': 'A visible limitation', 'evidence_card_ids': ['T07']}
                              for i, key in enumerate('ABC', 1)]}
        }
        self.messages = [
            {'role': 'user', 'content': 'I want to learn electronics.'}, self.offer,
            {'role': 'user', 'content': 'I pick B.', 'selection': {'option_id': 'B', 'sku_id': '2'}},
            {'role': 'assistant', 'content': 'You chose B.', 'reference': {
                'action': 'confirm_selection', 'selected_sku_ids': ['2'], 'options': [], 'must_cover': ['confirm B']}}
        ]

    def test_public_choices_keep_visible_details_without_grading_metadata(self):
        answer = json.loads(public_message(self.offer)['content'])
        self.assertEqual(len(answer['options']), 3)
        self.assertEqual(answer['options'][1]['tradeoff'], 'A visible limitation')
        self.assertNotIn('evidence_card_ids', answer['options'][0])
        self.assertNotIn('must_cover', answer)

    def test_first_case_cannot_see_target_or_future_pick(self):
        case = make_case({'id': 'DEV01', 'messages': self.messages}, 1)
        self.assertEqual(case['input_messages'], [self.messages[0]])
        self.assertEqual(len(json.loads(case['reference_output'])['options']), 3)
        self.assertNotIn('hidden grading note', case['reference_output'])

    def test_confirmation_sees_prior_options_and_explicit_user_selection(self):
        case = make_case({'id': 'DEV01', 'messages': self.messages}, 3)
        history = case['input_messages']
        self.assertEqual(len(history), 3)
        self.assertEqual(json.loads(history[1]['content'])['options'][1]['sku_id'], '2')
        self.assertEqual(json.loads(history[2]['content'])['selection'], {'option_id': 'B', 'sku_id': '2'})
        self.assertNotIn('confirm B', json.dumps(history))
        self.assertIsNone(case['actual_response'])


if __name__ == '__main__':
    unittest.main()
