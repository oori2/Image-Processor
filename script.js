document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const fileInput = document.getElementById('fileInput');
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    const controlsWrapper = document.getElementById('controlsWrapper');
    const placeholderText = document.getElementById('placeholderText');
    const resetButton = document.getElementById('resetButton');
    const downloadButton = document.getElementById('downloadButton');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const sliders = document.querySelectorAll('.slider');

    // Slider Value Labels
    const sliderValueLabels = {
        brightness: document.getElementById('brightnessValue'),
        contrast: document.getElementById('contrastValue'),
        saturate: document.getElementById('saturateValue'),
        blur: document.getElementById('blurValue'),
    };

    // Image object
    const img = new Image();
    
    // Filter state
    let filterState = {
        brightness: 100,
        contrast: 100,
        saturate: 100,
        grayscale: 0,
        sepia: 0,
        invert: 0,
        blur: 0
    };
    
    const defaultState = { ...filterState };

    // ===== Event Listeners =====

    fileInput.addEventListener('change', handleImageUpload);
    resetButton.addEventListener('click', resetFilters);
    downloadButton.addEventListener('click', downloadImage);
    window.addEventListener('resize', () => drawImage(true));

    filterButtons.forEach(button => {
        button.addEventListener('click', handleFilterButton);
    });

    sliders.forEach(slider => {
        slider.addEventListener('input', handleSlider);
    });

    // ===== Functions =====

    function handleImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            img.onload = () => {
                resetFilters(false); // Reset filters but don't redraw
                drawImage(true); // Draw for the first time
                controlsWrapper.classList.remove('hidden');
                placeholderText.classList.add('hidden');
                canvas.classList.remove('hidden');
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }

    function drawImage(resizeCanvas = false) {
        if (!img.src) return;
        
        if (resizeCanvas) {
            const container = document.getElementById('canvasContainer');
            const containerWidth = container.clientWidth - 32; // - padding
            const containerHeight = container.clientHeight - 32;

            const imgAspectRatio = img.naturalWidth / img.naturalHeight;
            const containerAspectRatio = containerWidth / containerHeight;

            let canvasWidth, canvasHeight;

            if (imgAspectRatio > containerAspectRatio) {
                canvasWidth = containerWidth;
                canvasHeight = containerWidth / imgAspectRatio;
            } else {
                canvasHeight = containerHeight;
                canvasWidth = containerHeight * imgAspectRatio;
            }

            canvas.width = canvasWidth;
            canvas.height = canvasHeight;
        }
        
        applyAllFilters();
    }

    function applyAllFilters() {
        if (!img.src) return;

        // Build filter string
        const filterString = [
            `brightness(${filterState.brightness}%)`,
            `contrast(${filterState.contrast}%)`,
            `saturate(${filterState.saturate}%)`,
            `grayscale(${filterState.grayscale}%)`,
            `sepia(${filterState.sepia}%)`,
            `invert(${filterState.invert}%)`,
            `blur(${filterState.blur}px)`
        ].join(' ');

        ctx.filter = filterString;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }

    function handleFilterButton(e) {
        const filter = e.target.dataset.filter;
        const targetButton = e.target;
        
        // Special case for 'Vibrant'
        if (filter === 'saturate' && targetButton.dataset.value) {
            const vibrantValue = targetButton.dataset.value; // "200"
            let newValue;

            // Check if it's already vibrant. If so, reset to default (100).
            if (filterState.saturate == vibrantValue) { 
                newValue = defaultState.saturate; // 100
                targetButton.classList.remove('bg-blue-500');
                targetButton.classList.add('bg-gray-700');
            } else {
                newValue = vibrantValue; // 200
                targetButton.classList.add('bg-blue-500');
                targetButton.classList.remove('bg-gray-700');
            }
            
            filterState.saturate = newValue;
            document.getElementById('saturate').value = newValue;
            updateSliderLabel('saturate', newValue);
            
        } else {
            // Toggle 0 and 100 for other filters
            const newValue = filterState[filter] === 0 ? 100 : 0;
            filterState[filter] = newValue;
            
            // Toggle active class
            targetButton.classList.toggle('bg-blue-500');
            targetButton.classList.toggle('bg-gray-700');
        }
        
        applyAllFilters();
    }

    function handleSlider(e) {
        const filter = e.target.dataset.filter;
        const value = e.target.value;
        filterState[filter] = value;
        
        updateSliderLabel(filter, value);
        
        // If user moves the saturate slider, update the 'Vibrant' button state
        if (filter === 'saturate') {
            const vibrantButton = document.querySelector('.filter-btn[data-filter="saturate"][data-value]');
            if (vibrantButton) {
                if (value == vibrantButton.dataset.value) {
                    // This handles the case where they slide *to* 200
                    vibrantButton.classList.add('bg-blue-500');
                    vibrantButton.classList.remove('bg-gray-700');
                } else {
                    // This handles the case where they slide *away* from 200
                    vibrantButton.classList.remove('bg-blue-500');
                    vibrantButton.classList.add('bg-gray-700');
                }
            }
        }

        applyAllFilters();
    }

    function updateSliderLabel(filter, value) {
        if (sliderValueLabels[filter]) {
            const unit = filter === 'blur' ? 'px' : '%';
            sliderValueLabels[filter].textContent = `${value}${unit}`;
        }
    }
    
    function resetFilters(redraw = true) {
        filterState = { ...defaultState };
        
        // Reset slider UI
        sliders.forEach(slider => {
            const filter = slider.dataset.filter;
            slider.value = defaultState[filter];
            updateSliderLabel(filter, defaultState[filter]);
        });

        // Reset button UI
        filterButtons.forEach(button => {
            button.classList.remove('bg-blue-500');
            button.classList.add('bg-gray-700');
        });
        
        if (redraw) {
            applyAllFilters();
        }
    }

    function downloadImage() {
        const link = document.createElement('a');
        link.download = 'processed-image.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
    }

});

