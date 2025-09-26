import { createUser } from "@/lib/data";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
const searchParams = request.nextUrl.searchParams;
const page = Number(searchParams.get("page")) || 1;
const limit = Number(searchParams.get("limit")) || 50;

const users = createUser(limit * Number(page));

console.log('limit', limit);
console.log('page', page);

const data = {
  users,
  page,
  limit,
};

//imitate delay
await new Promise(resolve => setTimeout(resolve, 1000));

  return NextResponse.json(data);
}