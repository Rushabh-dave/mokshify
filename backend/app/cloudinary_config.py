import cloudinary
import cloudinary.uploader
import cloudinary.utils
import os
from dotenv import load_dotenv

load_dotenv()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True
)

def upload_video(file) -> dict:
    """
    Uploads a video file to Cloudinary.
    Returns dict with 'secure_url' and 'public_id'.
    """
    result = cloudinary.uploader.upload(
        file,
        resource_type="video",
        folder="pooja_videos"
    )
    return {
        "secure_url": result["secure_url"],
        "public_id": result["public_id"]
    }

def get_merged_video_url(common_public_id: str, personalized_public_id: str) -> str:
    """
    Generates a Cloudinary transformation URL that concatenates (splices)
    the personalized video after the common video.
    Uses fl_splice overlay to append the second video.
    """
    # Replace '/' with ':' in the overlay public_id as required by Cloudinary
    overlay_id = personalized_public_id.replace("/", ":")

    merged_url, _ = cloudinary.utils.cloudinary_url(
        common_public_id,
        resource_type="video",
        transformation=[
            {"width": 720, "height": 1280, "crop": "pad", "background": "black"},
            {
                "overlay": f"video:{overlay_id}",
                "flags": "splice",
                "width": 720,
                "height": 1280,
                "crop": "pad",
                "background": "black",
            },
            {"flags": "layer_apply"}
        ]
    )
    return merged_url
