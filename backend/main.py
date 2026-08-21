from fastapi import FastAPI, UploadFile, File, Form
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from openai import OpenAI

import os
import base64
import shutil


# Load environment variables
load_dotenv()


# Create OpenAI client
client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY")
)


app = FastAPI()


# Create folders
os.makedirs("uploads", exist_ok=True)
os.makedirs("edited", exist_ok=True)


# Serve images
app.mount(
    "/uploads",
    StaticFiles(directory="uploads"),
    name="uploads"
)

app.mount(
    "/edited",
    StaticFiles(directory="edited"),
    name="edited"
)


@app.get("/")
def home():
    return {
        "message": "Welcome to PromptForge"
    }


@app.post("/generate")
def generate_image(
    file: UploadFile = File(...),
    prompt: str = Form(...)
):

    # --------------------------------
    # 1. Save uploaded image
    # --------------------------------

    original_name = file.filename

    original_path = os.path.join(
        "uploads",
        original_name
    )

    with open(original_path, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )


    # --------------------------------
    # 2. Send image + prompt to OpenAI
    # --------------------------------

    with open(original_path, "rb") as image_file:

        result = client.images.edit(
            model="gpt-image-1.5",
            image=image_file,
            prompt=prompt,
        )


    # --------------------------------
    # 3. Get generated image
    # --------------------------------

    image_base64 = result.data[0].b64_json

    image_bytes = base64.b64decode(
        image_base64
    )


    # --------------------------------
    # 4. Save AI-generated image
    # --------------------------------

    name_without_extension = os.path.splitext(
        original_name
    )[0]

    edited_filename = (
        f"edited_{name_without_extension}.png"
    )

    edited_path = os.path.join(
        "edited",
        edited_filename
    )

    with open(edited_path, "wb") as output_file:

        output_file.write(
            image_bytes
        )


    # --------------------------------
    # 5. Return result
    # --------------------------------

    return {
        "message": "AI image generated successfully",
        "prompt": prompt,
        "original_image": f"/uploads/{original_name}",
        "edited_image": f"/edited/{edited_filename}"
    }
