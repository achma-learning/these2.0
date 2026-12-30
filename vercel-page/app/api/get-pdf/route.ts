import axios, { AxiosError } from "axios";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_HOST = "wd.fmpm.uca.ma";
const ALLOWED_PREFIX = "/biblio/theses/";

export const GET = async (req: NextRequest) => {
  const parsedUrl = new URL(req.url);
  const rawPdf = (parsedUrl.searchParams.get("url") || "").trim();

  if (!rawPdf) {
    return NextResponse.json({ message: "PDF URL not found" }, { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(rawPdf);
  } catch {
    return NextResponse.json({ message: "Invalid PDF URL" }, { status: 400 });
  }

  if (
    (target.protocol !== "https:" && target.protocol !== "http:") ||
    target.hostname !== ALLOWED_HOST ||
    !target.pathname.startsWith(ALLOWED_PREFIX) ||
    !/\.pdf$/i.test(target.pathname)
  ) {
    return NextResponse.json({ message: "URL not allowed" }, { status: 403 });
  }

  target.protocol = "https:";
  const rawName = target.pathname.slice(target.pathname.lastIndexOf("/") + 1) || "these.pdf";
  const filename = rawName.replace(/[^a-zA-Z0-9._-]/g, "_");

  try {
    const response = await axios.get(target.toString(), {
      responseType: "arraybuffer",
      timeout: 30000,
    });

    return new Response(response.data, {
      headers: {
        "content-type": "application/pdf",
        "Content-Disposition": `inline; filename="${filename}"`,
      },
    });
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      const axiosError: AxiosError = error;
      console.error("Error fetching PDF:", axiosError.message);
      return NextResponse.json(
        { message: "pdf not found in server" },
        { status: axiosError.response?.status === 404 ? 404 : 502 }
      );
    }
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Error fetching PDF:", message);
    return NextResponse.json({ message }, { status: 500 });
  }
};
