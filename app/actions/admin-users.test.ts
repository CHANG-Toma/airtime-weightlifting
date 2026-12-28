import { Role } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createUserWithActivation } from "@/app/actions/admin-users";

const {
  requireAdminSessionMock,
  prismaMock,
  sendActivationEmailMock,
  writeAuditLogMock,
  checkRateLimitMock,
} = vi.hoisted(() => ({
  requireAdminSessionMock: vi.fn(),
  prismaMock: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
  },
  sendActivationEmailMock: vi.fn(),
  writeAuditLogMock: vi.fn(),
  checkRateLimitMock: vi.fn(),
}));

vi.mock("@/lib/auth/admin", () => ({
  requireAdminSession: requireAdminSessionMock,
}));

vi.mock("@/lib/db", () => ({
  prisma: prismaMock,
}));

vi.mock("@/lib/email/send-activation", () => ({
  sendActivationEmail: sendActivationEmailMock,
}));

vi.mock("@/lib/security/audit", () => ({
  writeAuditLog: writeAuditLogMock,
}));

vi.mock("@/lib/security/rate-limit", () => ({
  pruneRateLimitBuckets: vi.fn(),
  checkRateLimit: checkRateLimitMock,
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("createUserWithActivation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    checkRateLimitMock.mockReturnValue({ ok: true });
    sendActivationEmailMock.mockResolvedValue({
      ok: true,
      mode: "smtp",
    });
    prismaMock.user.create.mockResolvedValue({
      id: "user-new",
      email: "admin2@club.fr",
      name: "Second Admin",
      role: Role.ADMIN,
    });
  });

  it("refuse la création si la session n’est pas admin", async () => {
    const { redirect } = await import("next/navigation");
    requireAdminSessionMock.mockImplementation(() => {
      throw redirect("/dashboard/coach");
    });

    await expect(
      createUserWithActivation(null, new FormData()),
    ).rejects.toEqual(expect.objectContaining({ digest: expect.any(String) }));
    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it("crée un compte admin avec activation", async () => {
    requireAdminSessionMock.mockResolvedValue({
      id: "admin-1",
      email: "admin@club.fr",
      name: "Admin",
      role: Role.ADMIN,
    });
    prismaMock.user.findUnique.mockResolvedValue(null);

    const formData = new FormData();
    formData.set("name", "Second Admin");
    formData.set("email", "admin2@club.fr");
    formData.set("role", Role.ADMIN);

    const result = await createUserWithActivation(null, formData);

    expect(result.ok).toBe(true);
    expect(prismaMock.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          role: Role.ADMIN,
          email: "admin2@club.fr",
        }),
      }),
    );
    expect(sendActivationEmailMock).toHaveBeenCalled();
    expect(writeAuditLogMock).toHaveBeenCalledWith(
      expect.objectContaining({
        actorId: "admin-1",
        action: "admin.user.create",
      }),
    );
  });

  it("signale un email déjà utilisé", async () => {
    requireAdminSessionMock.mockResolvedValue({
      id: "admin-1",
      email: "admin@club.fr",
      name: "Admin",
      role: Role.ADMIN,
    });
    prismaMock.user.findUnique.mockResolvedValue({ id: "existing" });

    const formData = new FormData();
    formData.set("name", "Autre");
    formData.set("email", "deja@club.fr");
    formData.set("role", Role.COACH);

    const result = await createUserWithActivation(null, formData);

    expect(result.ok).toBe(false);
    expect(result.message).toBe("Cet email est déjà utilisé.");
    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });
});