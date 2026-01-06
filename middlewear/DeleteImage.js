import fs from "fs";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

async function deleteImageNow (name){
     const oldFileName = name.split('/').pop();
                    const oldFilePath = path.join(UPLOAD_DIR, oldFileName);
                    try { await fs.promises.unlink(oldFilePath); } catch (err) { if (err.code !== 'ENOENT') console.error(err); }

}

export default deleteImageNow
