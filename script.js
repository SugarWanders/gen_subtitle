document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const imageLoader = document.getElementById('imageLoader');
    const generateBtn = document.getElementById('generateBtn');
    const saveBtn = document.getElementById('saveBtn');
    const copyBtn = document.getElementById('copyBtn');

    const resetBtn = document.getElementById('resetBtn');
    const subtitleText = document.getElementById('subtitleText');
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');

    // --- State ---
    let currentImage = null;
    let originalCanvasState = null;

    // --- Controls ---
    const controls = {
        subtitleHeight: document.getElementById('subtitleHeight'),
        fontSize: document.getElementById('fontSize'),
        fontStyle: document.getElementById('fontStyle'),
        fontWeight: document.getElementById('fontWeight'),
        bgColor: document.getElementById('bgColor'),
        bgColorHex: document.getElementById('bgColorHex'),
        bgOpacity: document.getElementById('bgOpacity'),
        fontColor: document.getElementById('fontColor'),
        fontColorHex: document.getElementById('fontColorHex'),
        strokeColor: document.getElementById('strokeColor'),
        strokeColorHex: document.getElementById('strokeColorHex'),

    };

    // --- Utility Functions ---
    const hexToRgba = (hex, opacity) => {
        let r = 0, g = 0, b = 0;
        if (hex.length == 4) {
            r = parseInt(hex[1] + hex[1], 16);
            g = parseInt(hex[2] + hex[2], 16);
            b = parseInt(hex[3] + hex[3], 16);
        } else if (hex.length == 7) {
            r = parseInt(hex[1] + hex[2], 16);
            g = parseInt(hex[3] + hex[4], 16);
            b = parseInt(hex[5] + hex[6], 16);
        }
        return `rgba(${r},${g},${b},${opacity})`;
    };

    const syncColorInputs = (colorPicker, hexInput) => {
        colorPicker.addEventListener('input', (e) => hexInput.value = e.target.value);
        hexInput.addEventListener('input', (e) => {
            if (/^#[0-9A-F]{6}$/i.test(e.target.value) || /^#[0-9A-F]{3}$/i.test(e.target.value)) {
                colorPicker.value = e.target.value;
            }
        });
    };

    // --- Event Listeners ---
    syncColorInputs(controls.bgColor, controls.bgColorHex);
    syncColorInputs(controls.fontColor, controls.fontColorHex);
    syncColorInputs(controls.strokeColor, controls.strokeColorHex);

    imageLoader.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                currentImage = img;
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);
                originalCanvasState = ctx.getImageData(0, 0, canvas.width, canvas.height);

                resetBtn.style.display = 'inline-block';
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });

    generateBtn.addEventListener('click', () => {
        if (!currentImage) {
            alert('请先选择一张图片！');
            return;
        }

        // Restore original image before drawing
        ctx.putImageData(originalCanvasState, 0, 0);

        const subtitleHeight = parseInt(controls.subtitleHeight.value, 10);
        const fontSize = parseInt(controls.fontSize.value, 10);
        const fontStyle = controls.fontStyle.value;
        const fontWeight = controls.fontWeight.value;
        const bgColor = controls.bgColor.value;
        const bgOpacity = parseFloat(controls.bgOpacity.value);
        const fontColor = controls.fontColor.value;
        const strokeColor = controls.strokeColor.value;
        const lines = subtitleText.value.split('\n').filter(line => line.trim() !== '');

        const newAreaHeight = Math.max(0, lines.length - 1) * subtitleHeight;
        canvas.height = currentImage.height + newAreaHeight;
        ctx.drawImage(currentImage, 0, 0);

        if (lines.length === 0) return;

        const sliceY = currentImage.height - subtitleHeight;
        const backgroundSlice = ctx.getImageData(0, sliceY, canvas.width, subtitleHeight);

        ctx.font = `${fontWeight} ${fontSize}px ${fontStyle}`;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        lines.forEach((line, index) => {
            let y, textY;
            const bgFillColor = hexToRgba(bgColor, bgOpacity);

            if (index === 0) {
                y = sliceY;
                ctx.fillStyle = bgFillColor;
                ctx.fillRect(0, y, canvas.width, subtitleHeight);
            } else {
                y = currentImage.height + (index - 1) * subtitleHeight;
                ctx.putImageData(backgroundSlice, 0, y);
                // Draw a semi-transparent overlay on the pasted slice to tint it
                ctx.fillStyle = bgFillColor;
                ctx.fillRect(0, y, canvas.width, subtitleHeight);
            }
            
            textY = y + subtitleHeight / 2;

            ctx.fillStyle = fontColor;
            ctx.strokeText(line, canvas.width / 2, textY);
            ctx.fillText(line, canvas.width / 2, textY);
        });
    });

    saveBtn.addEventListener('click', () => {
        if (!currentImage) {
            alert('没有可保存的图片！');
            return;
        }
        const link = document.createElement('a');
        link.download = 'subtitle-image.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
    });

    copyBtn.addEventListener('click', () => {
        if (!currentImage) {
            alert('没有可复制的图片！');
            return;
        }
        canvas.toBlob(blob => {
            navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
                .then(() => alert('图片已复制到剪贴板！'))
                .catch(err => console.error('无法复制图片: ', err));
        });
    });

    subtitleText.addEventListener('input', () => {
        subtitleText.style.height = 'auto';
        subtitleText.style.height = (subtitleText.scrollHeight) + 'px';
    });

    resetBtn.addEventListener('click', () => {
        if (originalCanvasState) {
            canvas.width = currentImage.width;
            canvas.height = currentImage.height;
            ctx.putImageData(originalCanvasState, 0, 0);
        }
    });
});