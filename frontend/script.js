const imageInput = document.getElementById("imageInput");
const imagePreview = document.getElementById("imagePreview");
const imageInfo = document.getElementById("imageInfo");

const promptInput = document.getElementById("promptInput");
const characterCount = document.getElementById("characterCount");

const generateButton = document.getElementById("generateButton");
const clearButton = document.getElementById("clearButton");

const status = document.getElementById("status");

const result = document.getElementById("result");
const resultImage = document.getElementById("resultImage");

let selectedImage = null;


// ---------------------------------------
// Image selection
// ---------------------------------------

imageInput.addEventListener("change", function () {

    selectedImage = imageInput.files[0];

    if (!selectedImage) {
        return;
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(selectedImage.type)) {

        status.textContent =
            "Please select a JPG, PNG or WebP image.";

        imageInput.value = "";
        selectedImage = null;

        return;
    }

    const maxSize = 10 * 1024 * 1024;

    if (selectedImage.size > maxSize) {

        status.textContent =
            "Image must be smaller than 10 MB.";

        imageInput.value = "";
        selectedImage = null;

        return;
    }


    // Create preview

    const imageURL =
        URL.createObjectURL(selectedImage);

    imagePreview.innerHTML = `
        <img
            src="${imageURL}"
            alt="Selected image"
        >
    `;


    // Display file information

    const sizeInMB =
        (selectedImage.size / (1024 * 1024)).toFixed(2);

    imageInfo.textContent =
        `${selectedImage.name} • ${sizeInMB} MB`;


    status.textContent =
        "Image selected successfully.";

    result.style.display = "none";
});


// ---------------------------------------
// Character counter
// ---------------------------------------

promptInput.addEventListener("input", function () {

    characterCount.textContent =
        `${promptInput.value.length} / 500`;

});


// ---------------------------------------
// Example prompts
// ---------------------------------------

const exampleButtons =
    document.querySelectorAll(".example-btn");

exampleButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        promptInput.value =
            button.dataset.prompt;

        characterCount.textContent =
            `${promptInput.value.length} / 500`;

        promptInput.focus();

    });

});


// ---------------------------------------
// Generate image
// ---------------------------------------

generateButton.addEventListener(
    "click",
    async function () {

        if (!selectedImage) {

            status.textContent =
                "Please select an image first.";

            return;
        }


        const prompt =
            promptInput.value.trim();


        if (!prompt) {

            status.textContent =
                "Please enter an editing prompt.";

            promptInput.focus();

            return;
        }


        generateButton.disabled = true;

        generateButton.textContent =
            "⏳ Processing...";

        status.textContent =
            "Sending image to PromptForge...";


        const formData =
            new FormData();

        formData.append(
            "file",
            selectedImage
        );

        formData.append(
            "prompt",
            prompt
        );


        try {

            const response =
                await fetch(
                    "http://127.0.0.1:8000/generate",
                    {
                        method: "POST",
                        body: formData
                    }
                );


            if (!response.ok) {

                throw new Error(
                    `Server returned ${response.status}`
                );

            }


            const data =
                await response.json();


            resultImage.src =
                `http://127.0.0.1:8000${data.edited_image}`;


            result.style.display =
                "block";


            status.textContent =
                "Image processed successfully.";


            result.scrollIntoView({
                behavior: "smooth"
            });


        } catch (error) {

            console.error(error);

            status.textContent =
                "Unable to process the image. Check your backend server.";

        }


        generateButton.disabled =
            false;

        generateButton.textContent =
            "✨ Generate Edited Image";

    }
);


// ---------------------------------------
// Clear everything
// ---------------------------------------

clearButton.addEventListener(
    "click",
    function () {

        selectedImage = null;

        imageInput.value = "";

        imagePreview.innerHTML = "";

        imageInfo.textContent = "";

        promptInput.value = "";

        characterCount.textContent =
            "0 / 500";

        status.textContent = "";

        result.style.display =
            "none";

        resultImage.src = "";

    }
);
