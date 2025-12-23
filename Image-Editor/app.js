
const DEFAULT_FILTERS = {
  brightness: { value: 100, min: 0, max: 200, unit: "%" },
  contrast: { value: 100, min: 0, max: 200, unit: "%" },
  saturation: { value: 100, min: 0, max: 200, unit: "%" },
  hueRotation: { value: 0, min: 0, max: 360, unit: "deg" },
  blur: { value: 0, min: 0, max: 20, unit: "px" },
  grayscale: { value: 0, min: 0, max: 100, unit: "%" },
  sepia: { value: 0, min: 0, max: 100, unit: "%" },
  opacity: { value: 100, min: 0, max: 100, unit: "%" },
  invert: { value: 0, min: 0, max: 100, unit: "%" }
};

let filters = structuredClone(DEFAULT_FILTERS);

const imageCanvas = document.querySelector("#image-canvas");
const ctx = imageCanvas.getContext("2d");

const imgInput = document.querySelector("#image-input");
const resetBtn = document.querySelector("#reset-btn");
const downloadBtn = document.querySelector("#download-btn");
const beforeAfterBtn = document.querySelector("#before-after");

const filtersContainer = document.querySelector(".filters");
const presetsContainer = document.querySelector(".presets");

const placeholder = document.querySelector(".placeholder");

let image = null;


function createFilterSlider(name, config) {
  const wrapper = document.createElement("div");
  wrapper.className = "filter";

  const label = document.createElement("label");
  label.textContent = name;

  const valueText = document.createElement("span");
  valueText.textContent = `${config.value}${config.unit}`;

  const input = document.createElement("input");
  input.type = "range";
  input.min = config.min;
  input.max = config.max;
  input.value = config.value;

  input.addEventListener("input", () => {
    filters[name].value = input.value;
    valueText.textContent = `${input.value}${config.unit}`;
    applyFilters();
  });

  wrapper.append(label, valueText, input);
  return wrapper;
}

function renderFilters() {
  filtersContainer.innerHTML = "";
  Object.entries(filters).forEach(([name, config]) => {
    filtersContainer.appendChild(createFilterSlider(name, config));
  });
}

renderFilters();


imgInput.addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;

  const img = new Image();
  img.src = URL.createObjectURL(file);

  img.onload = () => {
    image = img;

    imageCanvas.width = img.width;
    imageCanvas.height = img.height;

    imageCanvas.style.display = "block";
    placeholder.style.display = "none";

    applyFilters();
  };
});

function buildCanvasFilter() {
  return Object.entries(filters)
    .map(([name, f]) => {
      const cssName =
        name === "hueRotation" ? "hue-rotate" :
        name === "saturation" ? "saturate" :
        name;
      return `${cssName}(${f.value}${f.unit})`;
    })
    .join(" ");
}

function applyFilters() {
  if (!image) return;

  ctx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);
  ctx.filter = buildCanvasFilter();
  ctx.drawImage(image, 0, 0);
}

const PRESETS = {
  Vintage: {
    brightness: 110,
    contrast: 90,
    saturation: 70,
    sepia: 40
  },
  BlackWhite: {
    grayscale: 100,
    contrast: 120
  },
  Cool: {
    saturation: 110,
    hueRotation: 200
  },
  Warm: {
    saturation: 120,
    hueRotation: 20
  }
};

function renderPresets() {
  presetsContainer.innerHTML = "";

  Object.keys(PRESETS).forEach(presetName => {
    const btn = document.createElement("button");
    btn.className = "preset-btn";
    btn.textContent = presetName;

    btn.addEventListener("click", () => {
      Object.entries(PRESETS[presetName]).forEach(([key, value]) => {
        if (filters[key]) filters[key].value = value;
      });

      renderFilters();
      applyFilters();
    });

    presetsContainer.appendChild(btn);
  });
}

renderPresets();

function drawOriginal() {
  if (!image) return;

  ctx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);
  ctx.filter = "none";
  ctx.drawImage(image, 0, 0);
}

beforeAfterBtn.addEventListener("mousedown", drawOriginal);
beforeAfterBtn.addEventListener("mouseup", applyFilters);
beforeAfterBtn.addEventListener("mouseleave", applyFilters);

resetBtn.addEventListener("click", () => {
  filters = structuredClone(DEFAULT_FILTERS);
  renderFilters();
  applyFilters();
});

downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.href = imageCanvas.toDataURL("image/png");
  link.download = "edited-image.png";
  link.click();
});

document.addEventListener("keydown", e => {
  if (e.key === "r") resetBtn.click();
  if (e.key === "d") downloadBtn.click();
});
