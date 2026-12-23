// JSON request to the admin API → its answer; { success: false, error } when it can't be read
// (e.g. the login expired and the answer is the login page)
export async function adminFetch(url, method = 'GET', body) {
  const isFile = body instanceof Blob;
  const res = await fetch(url, {
    method,
    ...(body && {
      headers: { 'Content-Type': isFile ? body.type : 'application/json' },
      body: isFile ? body : JSON.stringify(body),
    }),
  });
  try {
    return await res.json();
  } catch {
    return { success: false, error: 'Нэвтрэлт дууссан байж магадгүй. Хуудсаа дахин ачаална уу.' };
  }
}
