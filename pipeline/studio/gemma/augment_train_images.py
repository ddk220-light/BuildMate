"""Create 8 realistic phone-camera augmented variants from the 8 generated training images
so research/gemma-data/train_images/ has 16 total training images + manifest.json."""

import json
import random
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter
import numpy as np

ROOT = Path(__file__).resolve().parents[3]
IMG_DIR = ROOT / "research" / "gemma-data" / "train_images"

BASE_META = [
    {
        "file": "train_festive_family.jpg",
        "usable_for_photo_print": True,
        "photo_type": "vibrant_colorful_portrait",
        "visual_cues": "Bright outdoor daytime Indian family portrait in vibrant marigold, teal, magenta, and royal blue ethnic outfits; sharp focus and natural lighting.",
        "ideal_print_or_vibe": "HD UV Color Print (preserves vibrant festive colors) + Warm White or RGB base.",
    },
    {
        "file": "train_classic_elder_couple.jpg",
        "usable_for_photo_print": True,
        "photo_type": "classic_studio_portrait",
        "visual_cues": "Crisp studio portrait of an elegant older couple in cream, ivory, and gold attire against a clean light-grey backdrop.",
        "ideal_print_or_vibe": "Black & White Engraving (timeless monochrome) + Warm White base; refined minimal keepsake.",
    },
    {
        "file": "train_flash_glare_blur.jpg",
        "usable_for_photo_print": False,
        "photo_type": "bad_photo_flash_blur",
        "visual_cues": "Dim indoor selfie ruined by harsh direct flash glare, overexposed washed-out highlights, strong motion blur, and grain.",
        "ideal_print_or_vibe": "NOT usable for crisp photo printing or engraving. Gently explain glare/blur and pivot to caricature, name lamp, or Telepathy/Voicy lamp.",
    },
    {
        "file": "train_distant_dim_group.jpg",
        "usable_for_photo_print": False,
        "photo_type": "bad_photo_tiny_dim_group",
        "visual_cues": "Far-away grainy low-light restaurant shot of ~12 friends; faces are tiny, noisy, and lack sharp detail for engraving.",
        "ideal_print_or_vibe": "NOT usable for sharp engraving or small lamp photo print. Recommend a closer 1-2 person photo or pivot to custom text/caricature/interactive lamp.",
    },
    {
        "file": "train_boho_plant_livingroom.jpg",
        "usable_for_photo_print": True,
        "photo_type": "room_aesthetic",
        "visual_cues": "Warm boho living room shelf with terracotta ceramics, rattan textures, trailing green pothos plants, and soft afternoon sunlight.",
        "ideal_print_or_vibe": "Earthy warm organic decor; match terracotta, brass, wooden, or botanical gifts (avoid loud neon/plastic kitsch).",
    },
    {
        "file": "train_gamer_music_desk.jpg",
        "usable_for_photo_print": True,
        "photo_type": "room_aesthetic",
        "visual_cues": "Dark moody bedroom desk with studio headphones, vinyl turntable, speakers, and warm-purple/amber LED ambient glow.",
        "ideal_print_or_vibe": "Music & cozy-tech vibe; explicitly recommend Bluetooth Speaker base or RGB ambient lighting.",
    },
    {
        "file": "train_sage_study_nook.jpg",
        "usable_for_photo_print": True,
        "photo_type": "room_aesthetic",
        "visual_cues": "Calm sage-green & cream study table in morning light with ceramic mug, fabric-bound notebook, brass pen, and dried eucalyptus.",
        "ideal_print_or_vibe": "Minimalist serene stationery & mindful ritual aesthetic; monogrammed journals, warm white tones, calm hampers.",
    },
    {
        "file": "train_playful_kids_shelf.jpg",
        "usable_for_photo_print": True,
        "photo_type": "room_aesthetic",
        "visual_cues": "Cheerful pastel kids' corner in soft butter-yellow, mint, and sky-blue with picture books, beechwood toys, and plush bunny.",
        "ideal_print_or_vibe": "Cute, playful, wholesome aesthetic; soft pastel keepsakes and fun custom items.",
    },
]


def add_noise(img: Image.Image, sigma: float = 18.0, seed: int = 7) -> Image.Image:
    rng = np.random.default_rng(seed)
    arr = np.array(img, dtype=np.float32)
    noise = rng.normal(0, sigma, arr.shape)
    out = np.clip(arr + noise, 0, 255).astype(np.uint8)
    return Image.fromarray(out)


def center_crop_frac(img: Image.Image, frac: float = 0.72) -> Image.Image:
    w, h = img.size
    nw, nh = int(w * frac), int(h * frac)
    left = (w - nw) // 2
    top = (h - nh) // 2
    return img.crop((left, top, left + nw, top + nh)).resize((w, h), Image.Resampling.LANCZOS)


def main():
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    manifest = []
    for item in BASE_META:
        p = IMG_DIR / item["file"]
        if not p.exists():
            print(f"MISSING base image: {p}")
            continue
        manifest.append({**item, "is_augmented": False})

    # 8 realistic phone-camera augmented variants
    aug_specs = [
        (
            "train_festive_family.jpg",
            "train_festive_family_dark_noisy.jpg",
            lambda im: add_noise(ImageEnhance.Brightness(im).enhance(0.28), sigma=22, seed=11).filter(ImageFilter.GaussianBlur(radius=1.8)),
            {
                "usable_for_photo_print": False,
                "photo_type": "bad_photo_underexposed_noisy",
                "visual_cues": "Heavily underexposed, dark, grainy, and soft-blurred family shot taken in poor lighting; faces lack clarity.",
                "ideal_print_or_vibe": "NOT ideal for photo lamp engraving/UV print — honestly flag darkness & grain, ask for a brighter original or pivot to name/caricature/Telepathy.",
            },
        ),
        (
            "train_classic_elder_couple.jpg",
            "train_classic_elder_couple_motion_blur.jpg",
            lambda im: ImageEnhance.Contrast(im.filter(ImageFilter.GaussianBlur(radius=4.2))).enhance(0.82),
            {
                "usable_for_photo_print": False,
                "photo_type": "bad_photo_motion_blur",
                "visual_cues": "Noticeably blurry, out-of-focus portrait of an older couple where eyes and facial features are smudged.",
                "ideal_print_or_vibe": "NOT ideal for crisp B&W engraving — kindly explain the blur would lose facial detail and ask for a sharper shot or suggest a photo-free keepsake.",
            },
        ),
        (
            "train_festive_family.jpg",
            "train_festive_family_warm_crop.jpg",
            lambda im: ImageEnhance.Color(center_crop_frac(im, 0.72)).enhance(1.18),
            {
                "usable_for_photo_print": True,
                "photo_type": "vibrant_colorful_portrait",
                "visual_cues": "Tighter vibrant colorful crop of smiling Indian family in rich festive outfits with crisp natural light.",
                "ideal_print_or_vibe": "HD UV Color Print to keep festive colors popping; great on acrylic frame or rotating photo lamp.",
            },
        ),
        (
            "train_classic_elder_couple.jpg",
            "train_classic_elder_couple_bw_mono.jpg",
            lambda im: ImageEnhance.Contrast(im.convert("L").convert("RGB")).enhance(1.12),
            {
                "usable_for_photo_print": True,
                "photo_type": "classic_monochrome_portrait",
                "visual_cues": "Sharp black-and-white monochrome studio portrait of an older couple with clean facial contrast.",
                "ideal_print_or_vibe": "Black & White Engraving + Warm White base — classic, timeless heirloom keepsake.",
            },
        ),
        (
            "train_boho_plant_livingroom.jpg",
            "train_boho_plant_livingroom_dim_dusk.jpg",
            lambda im: ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(0.62)).enhance(1.12),
            {
                "usable_for_photo_print": True,
                "photo_type": "room_aesthetic",
                "visual_cues": "Cozy dusk-lit boho shelf with warm earthy terracotta, woven textures, and leafy plants.",
                "ideal_print_or_vibe": "Warm ambient glow (Warm White base), earthy brass/terracotta accents, calm organic gifts.",
            },
        ),
        (
            "train_gamer_music_desk.jpg",
            "train_gamer_music_desk_crop.jpg",
            lambda im: ImageEnhance.Contrast(center_crop_frac(im, 0.75)).enhance(1.08),
            {
                "usable_for_photo_print": True,
                "photo_type": "room_aesthetic",
                "visual_cues": "Close-up of dark minimalist music desk with headphones, turntable vibe, and subtle RGB accent lighting.",
                "ideal_print_or_vibe": "Bluetooth Speaker base or RGB base for matching mood lighting and playlists.",
            },
        ),
        (
            "train_sage_study_nook.jpg",
            "train_sage_study_nook_cool_crop.jpg",
            lambda im: ImageEnhance.Brightness(center_crop_frac(im, 0.74)).enhance(1.06),
            {
                "usable_for_photo_print": True,
                "photo_type": "room_aesthetic",
                "visual_cues": "Tight minimalist desk nook with sage green tones, ceramic mug, fabric notebook, and brass pen.",
                "ideal_print_or_vibe": "Sleek monogrammed stationery, neutral desk gifts, calm uncluttered hampers.",
            },
        ),
        (
            "train_playful_kids_shelf.jpg",
            "train_playful_kids_shelf_warm.jpg",
            lambda im: ImageEnhance.Color(center_crop_frac(im, 0.76)).enhance(1.15),
            {
                "usable_for_photo_print": True,
                "photo_type": "room_aesthetic",
                "visual_cues": "Warm playful pastel kids' shelf crop with books, wooden toys, and cheerful soft tones.",
                "ideal_print_or_vibe": "Playful, cute, bright keepsakes or fun personalized room accents.",
            },
        ),
    ]

    for src_name, dst_name, fn, meta in aug_specs:
        src = IMG_DIR / src_name
        if not src.exists():
            continue
        im = Image.open(src).convert("RGB")
        out = fn(im)
        out.save(IMG_DIR / dst_name, "JPEG", quality=86)
        manifest.append({"file": dst_name, **meta, "is_augmented": True, "source": src_name})
        print(f"Created augmented image: {dst_name}")

    (IMG_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Saved manifest.json with {len(manifest)} images.")


if __name__ == "__main__":
    main()
