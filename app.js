const briefInput = document.querySelector("#brief");
const nameInput = document.querySelector("#team-name");
const introInput = document.querySelector("#team-intro");
const photoInput = document.querySelector("#photo");
const fileName = document.querySelector("#file-name");
const downloadButton = document.querySelector("#download");
const statusMessage = document.querySelector("#status");
const canvas = document.querySelector("#poster");
const context = canvas.getContext("2d");

let uploadedImage = null;
let imageUrl = null;

function makeTeamName(brief) {
  const cleaned = brief.trim().replace(/[.!?。！？,，]+$/u, "");
  const phrase = cleaned.split(/[은는이가을를와과에서로의]\s*/u)[0].trim();
  const base = (phrase || cleaned).slice(0, 12);
  return base ? `${base} 크루` : "우리들의 모임";
}

function makeIntroduction(brief) {
  const description = brief.trim().replace(/[.!?。！？]+$/u, "");
  if (!description) {
    return "";
  }
  return `우리는 ${description}을 위해 모인 팀입니다. 서로의 아이디어를 나누고, 작은 실천을 모아 함께 변화를 만들어가요.`;
}

function drawCoverImage(image, x, y, width, height) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  const sourceX = (image.naturalWidth - sourceWidth) / 2;
  const sourceY = (image.naturalHeight - sourceHeight) / 2;
  context.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    x,
    y,
    width,
    height,
  );
}

function wrapText(text, x, y, maxWidth, lineHeight, maxLines) {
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
  const imageHeight = 900;

  context.clearRect(0, 0, width, height);
  if (uploadedImage) {
    drawCoverImage(uploadedImage, 0, 0, width, imageHeight);
  } else {
    const background = context.createLinearGradient(0, 0, width, imageHeight);
    background.addColorStop(0, "#aab69b");
    background.addColorStop(1, "#58644b");
    context.fillStyle = background;
    context.fillRect(0, 0, width, imageHeight);
    context.fillStyle = "rgb(255 255 255 / 12%)";
    context.beginPath();
    context.arc(810, 240, 205, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(200, 720, 280, 0, Math.PI * 2);
    context.fill();
  }

  const fade = context.createLinearGradient(0, 520, 0, height);
  fade.addColorStop(0, "rgb(20 27 17 / 0%)");
  fade.addColorStop(0.42, "rgb(20 27 17 / 55%)");
  fade.addColorStop(1, "rgb(20 27 17 / 94%)");
  context.fillStyle = fade;
  context.fillRect(0, 400, width, height - 400);

  context.fillStyle = "#dce4ce";
  context.font = "700 24px 'DM Sans', 'Noto Sans KR', sans-serif";
  context.letterSpacing = "5px";
  context.fillText("OUR STORY", 76, 1000);
  context.letterSpacing = "0px";

  context.fillStyle = "#ffffff";
  context.font = "800 68px 'DM Sans', 'Noto Sans KR', sans-serif";
  wrapText(nameInput.value.trim() || "우리들의 모임", 76, 1095, 930, 82, 2);

  context.fillStyle = "rgb(255 255 255 / 88%)";
  context.font = "400 32px 'DM Sans', 'Noto Sans KR', sans-serif";
  wrapText(introInput.value.trim() || "우리 팀의 이야기를 입력해보세요.", 76, 1205, 920, 48, 3);

  context.fillStyle = "#dce4ce";
  context.font = "600 20px 'DM Sans', 'Noto Sans KR', sans-serif";
  context.fillText("TOGETHER, WE MAKE IT HAPPEN", 76, 1330);
}

function updateGeneratedCopy() {
  const brief = briefInput.value.trim();
  nameInput.value = makeTeamName(brief);
  introInput.value = makeIntroduction(brief);
  drawPoster();
  statusMessage.textContent = brief
    ? "팀 소개 이미지가 업데이트됐어요."
    : "내용을 입력하고 사진을 추가해보세요.";
}

briefInput.addEventListener("input", updateGeneratedCopy);
nameInput.addEventListener("input", drawPoster);
introInput.addEventListener("input", drawPoster);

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

drawPoster();
