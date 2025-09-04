import { S3Client, DeleteObjectsCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: process.env.NEXT_PUBLIC_IDRIVE_REGION,
  endpoint: process.env.NEXT_PUBLIC_IDRIVE_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.NEXT_PUBLIC_IDRIVE_KEY,
    secretAccessKey: process.env.NEXT_PUBLIC_IDRIVE_SECRET,
  },
});

export async function deleteMultipleFromStorage(keys = []) {
  if (!keys.length) return;

  const command = new DeleteObjectsCommand({
    Bucket: process.env.NEXT_PUBLIC_IDRIVE_BUCKET,
    Delete: {
      Objects: keys.map((key) => ({ Key: key })),
      Quiet: false, // لو true مش هيرجعلك تفاصيل الملفات اللي اتشالت
    },
  });

  try {
    console.log("Deleting keys 🗑️", keys);
    const data = await s3.send(command);
    console.log("Delete result ✅:", data);
    return data;
  } catch (err) {
    console.error("Delete failed ❌:", err);
    throw err;
  }
}
