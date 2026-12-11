-- CreateTable
CREATE TABLE "conversations" (
    "id" UUID NOT NULL,
    "gameId" UUID NOT NULL,
    "assignmentId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conversations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "conversations_assignmentId_key" ON "conversations"("assignmentId");

-- CreateIndex
CREATE INDEX "conversations_gameId_idx" ON "conversations"("gameId");

-- AddForeignKey
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "draw_assignments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
