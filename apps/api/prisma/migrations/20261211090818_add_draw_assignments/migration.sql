-- CreateTable
CREATE TABLE "draw_assignments" (
    "id" UUID NOT NULL,
    "gameId" UUID NOT NULL,
    "giverMemberId" UUID NOT NULL,
    "receiverMemberId" UUID NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "draw_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "draw_assignments_gameId_idx" ON "draw_assignments"("gameId");

-- CreateIndex
CREATE UNIQUE INDEX "draw_assignments_gameId_giverMemberId_version_key" ON "draw_assignments"("gameId", "giverMemberId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "draw_assignments_gameId_receiverMemberId_version_key" ON "draw_assignments"("gameId", "receiverMemberId", "version");

-- AddForeignKey
ALTER TABLE "draw_assignments" ADD CONSTRAINT "draw_assignments_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "draw_assignments" ADD CONSTRAINT "draw_assignments_giverMemberId_fkey" FOREIGN KEY ("giverMemberId") REFERENCES "game_members"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "draw_assignments" ADD CONSTRAINT "draw_assignments_receiverMemberId_fkey" FOREIGN KEY ("receiverMemberId") REFERENCES "game_members"("id") ON DELETE CASCADE ON UPDATE CASCADE;
