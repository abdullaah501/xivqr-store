import redis from "./redis";

const resetCache = async (mainKey) => {
  try {
    const keys = await redis.smembers(mainKey);

    if (keys.length === 0) {
      console.log("No keys found to delete.");
      return;
    }

    // امسح كل الكيز اللي جوا الـ set
    for (const k of keys) {
      await redis.del(k);
    }

    // امسح set نفسه
    await redis.del(mainKey);

    console.log(`Deleted ${keys.length} cache keys and set ${mainKey}.`);
  } catch (error) {
    console.error("Error resetting cache:", error);
  }
};

export default resetCache;
