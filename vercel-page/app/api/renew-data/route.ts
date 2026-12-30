import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      message:
        "Disabled: data is refreshed daily by GitHub Actions (.github/workflows/update-data.yml).",
    },
    { status: 410 }
  );
}
