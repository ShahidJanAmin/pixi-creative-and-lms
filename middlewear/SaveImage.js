import fs from "fs";
import path from "path";
async function saveImage(file) {
 try {
  if (!file || file.size === 0 || file ===null) return null;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const uploadDir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

  const fileName = `${Date.now()}_${file.name}`;
  const filePath = path.join(uploadDir, fileName);
  fs.writeFileSync(filePath, buffer);

return `/api/uploads/${fileName}`;
 } catch (error) {
    return null
 }
}

export default saveImage