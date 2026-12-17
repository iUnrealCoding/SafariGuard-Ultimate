# Classifier feasibility review

This review records why a clothing-aware model has not been shipped in the iPhone build. A model card that lists the right words is not proof that it works on arbitrary Safari images, and model size/runtime matter on iPhone.

## Candidate review

### Genlook Try-On Safety Classifier

- Model card: https://huggingface.co/Genlook/tryon-safety-classifier
- License: Apache-2.0.
- Labels include `ok`, `revealing`, `lingerie`, and `adult`; swimwear and ravewear have separate heads.
- Its own model card says it is for product photos and virtual try-on gating, not judgments about people shown in images.
- The fine-tuned weights are about 0.9 GB; the published repository reports about 856 MB total storage across model files.
- Published cross-validation is on roughly 2,600 products / 5,000 catalog photos, not arbitrary web images or Safari screenshots.
- It requires PyTorch and OpenCLIP in its documented Python inference path. It is not a ready-to-embed Safari Web Extension or Core ML package.

**Decision:** do not ship this model as a Safari image classifier. Its domain mismatch, size, and runtime mismatch are material. Converting it to Core ML would still require mobile performance testing and a separate evaluation on real Safari page imagery.

### Desert Ant Labs Moderator

- Model page: https://huggingface.co/desert-ant-labs/moderator
- Documentation: https://desertant.com/docs/moderator/
- Its model card describes a small on-device model tuned to pass real swimwear and lingerie while detecting nudity and sexual activity.

**Decision:** not suitable as the only model for this product policy because the requested policy explicitly blocks swimwear and lingerie. It may be a useful future explicit-nudity signal, but it does not solve clothing taxonomy.

### Blue-Eye

- Model page: https://huggingface.co/pp1618/Blue-Eye
- Three labels: `safe`, `suggestive`, and `explicit`.
- Its published safe class explicitly includes swimwear and fitness imagery.
- The published architecture has about 303 million parameters and is not an iPhone Safari extension package.

**Decision:** not suitable for blocking bikinis and ordinary swimwear under the requested policy.

### Five-class clothing classifier

- Model page: https://huggingface.co/electblake/clothing_type_classifier
- Labels include denim shorts, lingerie, maid, nurse, and swim bikini.
- It has no general `other` class, so it cannot safely distinguish the broad range of ordinary clothing and unrelated image content on arbitrary webpages.

**Decision:** not safe as a standalone allow/block classifier.

## Required acceptance tests before enabling selective mode

A future model must be evaluated on a held-out, permissioned dataset that includes:
- explicit nudity and sexual activity;
- one-piece swimsuits and two-piece bikinis, including string and thong cuts;
- lingerie, bras, panties, thongs, and underwear;
- revealing outfits and sexualized poses;
- ordinary everyday clothing, professional clothing, sportswear, medical imagery, art, diagrams, and non-human images;
- photographs, illustrations, memes, screenshots, thumbnails, and heavily cropped images.

Report per-category precision, recall, false-negative rate, false-positive rate, latency, peak memory, battery impact, and performance on-device. Use confidence thresholds with an abstain/cover path. Do not enable a selective mode based only on a model card's self-reported aggregate accuracy.

## Current decision

The shipping extension remains offline and conservative. Strict mode covers detected media broadly. The selective clothing-aware mode is not enabled. This is a deliberate safety and reliability decision, not a claim that the requested classifier feature is complete.
