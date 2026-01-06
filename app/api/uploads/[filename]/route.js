import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

export async function GET(req, { params }) {
  try {
    const { filename } = await params;
    const filePath = path.join(process.cwd(),"uploads", filename);

    console.log(filename, 'the file names');
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ message: 'File not found' }, { status: 404 });
    }

    const buffer = await fs.promises.readFile(filePath);
    const ext = path.extname(filePath).substring(1); // jpg, png, etc.

    return new NextResponse(buffer, {
      headers: { 'Content-Type': `image/${ext}` },
    });
  } catch (error) {
    return NextResponse.json({ message: 'Failed to serve image', error: error.message }, { status: 500 });
  }
}
