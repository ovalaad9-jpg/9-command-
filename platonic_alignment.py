import torch
import platonic

# setup platonic metric
platonic_metric = platonic.Alignment(
    dataset="minhuh/prh",
    subset="wit_1024",
    models=["dinov2_g", "clip_h"],
)  # optional arguments: device, dtype, save_dir (or path to your features)

# load texts
texts = platonic_metric.get_data(modality="text")
print(f"Loaded {len(texts)} text samples from minhuh/prh (wit_1024)")


def score_language_model(language_model, token_inputs):
    # your model has to have `output_hidden_states=True`
    with torch.no_grad():
        llm_output = language_model(
            input_ids=token_inputs["input_ids"],
            attention_mask=token_inputs["attention_mask"],
        )
        feats = torch.stack(llm_output["hidden_states"]).permute(1, 0, 2, 3)

    # using average pooling (only on valid tokens)
    mask = token_inputs["attention_mask"].unsqueeze(-1).unsqueeze(1)
    feats = (feats * mask).sum(2) / mask.sum(2)

    # compute score. the score is dict for each model where each entry contains the (scores, maximal alignment layer indices)
    score = platonic_metric.score(feats, metric="mutual_knn", topk=10, normalize=True)
    return score
