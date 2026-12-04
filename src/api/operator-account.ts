import { ApiError, API_PREFIX, request } from "./client";

type NicknameReply = {
  nickname: string;
};

type AvatarReply = {
  avatar_url: string;
};

/** 改昵称：空串表示清空，后端会回退到 username 显示。 */
export async function updateOperatorNickname(
  nickname: string,
): Promise<string> {
  const envelope = await request<NicknameReply>(
    `${API_PREFIX}/operator/auth/me`,
    {
      method: "PATCH",
      body: { nickname },
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "更新成功但没有返回昵称");
  }

  return envelope.data.nickname;
}

/** 上传头像：原始图片字节，不是 multipart。 */
export async function uploadOperatorAvatar(file: File): Promise<string> {
  const bytes = await file.arrayBuffer();

  const envelope = await request<AvatarReply>(
    `${API_PREFIX}/operator/auth/avatar`,
    {
      method: "POST",
      rawBody: bytes,
      contentType: file.type || "application/octet-stream",
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "上传成功但没有返回头像地址");
  }

  return envelope.data.avatar_url;
}

/** 删除头像：成功后显示默认头像。 */
export async function deleteOperatorAvatar(): Promise<void> {
  await request<null>(`${API_PREFIX}/operator/auth/avatar`, {
    method: "DELETE",
  });
}

/**
 * 改密码：成功后服务端清 Cookie，并踢掉该账号所有 session。
 * 1001 旧密码错、1003 新密码不合法、1006 并发改密、1007 尝试过多。
 */
export async function changeOperatorPassword(
  oldPassword: string,
  newPassword: string,
): Promise<void> {
  await request<null>(`${API_PREFIX}/operator/auth/password`, {
    method: "POST",
    body: {
      old_password: oldPassword,
      new_password: newPassword,
    },
  });
}
