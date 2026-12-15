
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.IMGBB_API_KEY;

    const formData = await request.formData();
    const image = formData.get("image");

    if (!(image instanceof File)) {
      return NextResponse.json(
        { message: "Please select an image." },
        { status: 400 }
      );
    }

    if (!image.type.startsWith("image/")) {
      return NextResponse.json(
        { message: "Only image files are allowed." },
        { status: 400 }
      );
    }

    if (image.size > 32 * 1024 * 1024) {
      return NextResponse.json(
        { message: "Image size must be less than 32 MB." },
        { status: 400 }
      );
    }

    const uploadData = new FormData();
    uploadData.append("image", image);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      {
        method: "POST",
        body: uploadData,
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      return NextResponse.json(
        { message: "Image upload failed." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      imageUrl: result.data.url,
    });
  } catch {
    return NextResponse.json(
      { message: "Something went wrong while uploading the image." },
      { status: 500 }
    );
  }
}