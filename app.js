const nameInput = document.querySelector("#team-name");
const introInput = document.querySelector("#team-intro");
const introFontSizeInput = document.querySelector("#intro-font-size");
const introFontSizeValue = document.querySelector("#intro-font-size-value");
const photoInput = document.querySelector("#photo");
const fileName = document.querySelector("#file-name");
const photoFitInput = document.querySelector("#photo-fit");
const photoScaleInput = document.querySelector("#photo-scale");
const photoScaleValue = document.querySelector("#photo-scale-value");
const positionTargetInput = document.querySelector("#position-target");
const positionXInput = document.querySelector("#position-x");
const positionXValue = document.querySelector("#position-x-value");
const positionYInput = document.querySelector("#position-y");
const positionYValue = document.querySelector("#position-y-value");
const downloadButton = document.querySelector("#download");
const statusMessage = document.querySelector("#status");
const canvas = document.querySelector("#poster");
const context = canvas.getContext("2d");
const templateImage = new Image();

let uploadedImage = null;
let imageUrl = null;
let templateLoaded = false;
const positions = {
  photo: { x: 0, y: 0 },
  name: { x: 0, y: 0 },
  intro: { x: 0, y: 0 },
};

function drawImageInFrame(image, x, y, width, height, zoom, fit) {
  const fitScale = fit === "contain"
    ? Math.min(width / image.naturalWidth, height / image.naturalHeight)
    : Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const scale = fitScale * zoom;
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;

  if (fit === "cover") {
    context.save();
    context.beginPath();
    context.rect(x, y, width, height);
    context.clip();
  }
  context.drawImage(
    image,
    x + (width - drawWidth) / 2,
    y + (height - drawHeight) / 2,
    drawWidth,
    drawHeight,
  );
  if (fit === "cover") {
    context.restore();
  }
}

function getWrappedLines(text, maxWidth) {
  const words = text.split(/\s+/u).filter(Boolean);
  const lines = [];
  let line = "";

  for (const word of words) {
    const characters = [...word];
    let segment = "";
    for (const character of characters) {
      const candidate = segment + character;
      if (context.measureText(candidate).width > maxWidth && segment) {
        if (line) {
          lines.push(line);
          line = "";
        }
        lines.push(segment);
        segment = character;
      } else {
        segment = candidate;
      }
    }

    const candidate = line ? `${line} ${segment}` : segment;
    if (context.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = segment;
    } else {
      line = candidate;
    }
  }

  if (line) {
    lines.push(line);
  }

  return lines;
}

function wrapText(text, x, y, maxWidth, lineHeight, maxLines) {
  const lines = getWrappedLines(text, maxWidth);
  const visibleLines = lines.slice(0, maxLines);
  if (lines.length > maxLines) {
    let lastLine = visibleLines[maxLines - 1];
    while (lastLine && context.measureText(`${lastLine}…`).width > maxWidth) {
      lastLine = [...lastLine].slice(0, -1).join("");
    }
    visibleLines[maxLines - 1] = `${lastLine}…`;
  }

  visibleLines.forEach((visibleLine, index) => {
    context.fillText(visibleLine, x, y + index * lineHeight);
  });
}

function drawPoster() {
  const width = canvas.width;
  const height = canvas.height;

  context.clearRect(0, 0, width, height);
  if (!templateLoaded) {
    return;
  }

  context.drawImage(templateImage, 0, 0, width, height);

  const photoBox = {
    x: width * 0.2 + positions.photo.x,
    y: height * 0.036 + positions.photo.y,
    width: width * 0.6,
    height: height * 0.6,
  };
  if (uploadedImage) {
    drawImageInFrame(
      uploadedImage,
      photoBox.x,
      photoBox.y,
      photoBox.width,
      photoBox.height,
      Number(photoScaleInput.value) / 100,
      photoFitInput.value,
    );
  } else {
    context.fillStyle = "#20231f";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "700 92px 'Noto Sans KR', sans-serif";
    context.fillText(
      "사진 입력",
      photoBox.x + photoBox.width / 2,
      photoBox.y + photoBox.height / 2,
    );
  }

  context.fillStyle = "#000000";
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  context.font = "700 112px 'Noto Sans KR', sans-serif";
  wrapText(
    nameInput.value.trim() || "팀명",
    width / 2 + positions.name.x,
    height * 0.755 + positions.name.y,
    width * 0.82,
    124,
    2,
  );

  drawIntroduction(width, height);
}

function updatePositionControls() {
  const position = positions[positionTargetInput.value];
  positionXInput.value = String(position.x);
  positionYInput.value = String(position.y);
  positionXValue.textContent = `${position.x}px`;
  positionYValue.textContent = `${position.y}px`;
}

function drawIntroduction(width, height) {
  const introY = height * 0.86 + positions.intro.y;
  const maxTextHeight = height - 60 - introY;
  const maxFontSize = introFontSizeInput.value === "auto"
    ? 66
    : Number(introFontSizeInput.value);
  const text = introInput.value.trim() || "팀소개";
  let fontSize = maxFontSize;
  let lines;

  while (fontSize > 12) {
    context.font = `400 ${fontSize}px 'Noto Sans KR', sans-serif`;
    lines = getWrappedLines(text, width * 0.82);
    const lineHeight = fontSize * 1.25;
    if ((lines.length - 1) * lineHeight <= maxTextHeight) {
      break;
    }
    fontSize -= 1;
  }

  context.font = `400 ${fontSize}px 'Noto Sans KR', sans-serif`;
  lines = getWrappedLines(text, width * 0.82);
  const lineHeight = fontSize * 1.25;
  lines.forEach((line, index) => {
    context.fillText(
      line,
      width / 2 + positions.intro.x,
      introY + index * lineHeight,
    );
  });
  introFontSizeValue.textContent = `적용 크기: ${fontSize}px`;
}

nameInput.addEventListener("input", drawPoster);
introInput.addEventListener("input", drawPoster);
introFontSizeInput.addEventListener("change", drawPoster);
photoFitInput.addEventListener("change", drawPoster);
photoScaleInput.addEventListener("input", () => {
  photoScaleValue.value = `${photoScaleInput.value}%`;
  photoScaleValue.textContent = `${photoScaleInput.value}%`;
  drawPoster();
});
positionTargetInput.addEventListener("change", updatePositionControls);
positionXInput.addEventListener("input", () => {
  positions[positionTargetInput.value].x = Number(positionXInput.value);
  positionXValue.textContent = `${positionXInput.value}px`;
  drawPoster();
});
positionYInput.addEventListener("input", () => {
  positions[positionTargetInput.value].y = Number(positionYInput.value);
  positionYValue.textContent = `${positionYInput.value}px`;
  drawPoster();
});

photoInput.addEventListener("change", () => {
  const [file] = photoInput.files;
  if (!file) {
    return;
  }
  if (!file.type.startsWith("image/")) {
    statusMessage.textContent = "이미지 파일을 선택해주세요.";
    photoInput.value = "";
    return;
  }

  if (imageUrl) {
    URL.revokeObjectURL(imageUrl);
  }
  imageUrl = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    uploadedImage = image;
    photoScaleInput.value = "100";
    photoScaleInput.disabled = false;
    photoScaleValue.value = "100%";
    photoScaleValue.textContent = "100%";
    fileName.textContent = file.name;
    statusMessage.textContent = "사진을 배치했어요. 문구와 위치를 확인해보세요.";
    drawPoster();
    URL.revokeObjectURL(imageUrl);
    imageUrl = null;
  };
  image.onerror = () => {
    statusMessage.textContent = "사진을 불러오지 못했어요. 다른 이미지를 선택해주세요.";
    URL.revokeObjectURL(imageUrl);
    imageUrl = null;
    photoInput.value = "";
  };
  image.src = imageUrl;
});

downloadButton.addEventListener("click", () => {
  if (!templateLoaded) {
    statusMessage.textContent = "템플릿을 불러오지 못해 이미지를 만들 수 없어요.";
    return;
  }
  canvas.toBlob((blob) => {
    if (!blob) {
      statusMessage.textContent = "이미지를 만들지 못했어요. 다시 시도해주세요.";
      return;
    }
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = "team-introduction.png";
    link.click();
    URL.revokeObjectURL(downloadUrl);
    statusMessage.textContent = "소개 이미지를 다운로드했어요.";
  }, "image/png");
});

templateImage.onload = () => {
  Promise.all([
    document.fonts.load("700 112px 'Noto Sans KR'"),
    document.fonts.load("400 66px 'Noto Sans KR'"),
  ]).then(([boldFont, regularFont]) => {
    if (!boldFont.length || !regularFont.length) {
      console.error("Noto Sans KR font faces did not load.");
      statusMessage.textContent = "NotoSansKR-VF.ttf 폰트를 불러오지 못했어요.";
      return;
    }
    templateLoaded = true;
    downloadButton.disabled = false;
    statusMessage.textContent = "사진을 추가하고 팀 소개 문구를 확인해보세요.";
    drawPoster();
  }, (error) => {
    console.error("Failed to load NotoSansKR-VF.ttf.", error);
    statusMessage.textContent = "NotoSansKR-VF.ttf 폰트를 불러오지 못했어요.";
  });
};

templateImage.onerror = () => {
  statusMessage.textContent = "team_introduce.png 템플릿을 불러오지 못했어요.";
};

templateImage.src = new URL("team_introduce.png", document.baseURI).href;
drawPoster();
