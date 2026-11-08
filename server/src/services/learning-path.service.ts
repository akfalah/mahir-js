import { Role } from '../../generated/prisma/enums';

import { prisma } from '../applications/database';

import { ResponseError } from '../errors/response.error';

import { JwtPayload } from '../models/auth.model';

export class LearningPathService {
  private static async isModuleDone(moduleId: number, userId: number) {
    const materials = await prisma.material.findMany({
      where: { moduleId, isPublished: true },
      select: { id: true },
    });

    if (materials.length === 0) return false;

    const done = await prisma.materialProgress.count({
      where: {
        userId,
        isCompleted: true,
        materialId: { in: materials.map((material) => material.id) },
      },
    });

    return done === materials.length;
  }

  private static async isMaterialDone(materialId: number, userId: number) {
    const progress = await prisma.materialProgress.findFirst({
      where: { userId, materialId, isCompleted: true },
      select: { id: true },
    });

    return progress !== null;
  }

  private static async isExerciseDone(exerciseId: number, userId: number) {
    const progress = await prisma.exerciseProgress.findFirst({
      where: { userId, exerciseId, isCompleted: true },
      select: { id: true },
    });

    return progress !== null;
  }

  static async assertModuleUnlocked(
    module: { id: number; order: number },
    user?: JwtPayload,
  ) {
    if (user?.role === Role.ADMIN) return;

    // the closest published module before this one
    const previous = await prisma.module.findFirst({
      where: { isPublished: true, order: { lt: module.order } },
      orderBy: { order: 'desc' },
      select: { id: true },
    });

    if (!previous) return; // the first module is always open

    // a guest has no progress, so they are never "done"
    if (
      !user ||
      !(await LearningPathService.isModuleDone(previous.id, user.id))
    ) {
      throw new ResponseError(403, 'Complete the previous module first');
    }
  }

  static async assertMaterialUnlocked(
    material: { id: number; moduleId: number; order: number },
    user?: JwtPayload,
  ) {
    if (user?.role === Role.ADMIN) return;

    // the parent must be open first
    const module = await prisma.module.findUnique({
      where: { id: material.moduleId },
      select: { id: true, order: true },
    });

    if (module) await LearningPathService.assertModuleUnlocked(module, user);

    const previous = await prisma.material.findFirst({
      where: {
        moduleId: material.moduleId,
        isPublished: true,
        order: { lt: material.order },
      },
      orderBy: { order: 'desc' },
      select: { id: true },
    });

    if (!previous) return;

    if (
      !user ||
      !(await LearningPathService.isMaterialDone(previous.id, user.id))
    ) {
      throw new ResponseError(403, 'Complete the previous material first');
    }
  }

  static async assertExerciseUnlocked(
    exercise: { id: number; materialId: number; order: number },
    user?: JwtPayload,
  ) {
    if (user?.role === Role.ADMIN) return;

    const material = await prisma.material.findUnique({
      where: { id: exercise.materialId },
      select: { id: true, moduleId: true, order: true },
    });

    if (material) {
      await LearningPathService.assertMaterialUnlocked(material, user);
    }

    const previous = await prisma.exercise.findFirst({
      where: {
        materialId: exercise.materialId,
        isPublished: true,
        order: { lt: exercise.order },
      },
      orderBy: { order: 'desc' },
      select: { id: true },
    });

    if (!previous) return;

    if (
      !user ||
      !(await LearningPathService.isExerciseDone(previous.id, user.id))
    ) {
      throw new ResponseError(403, 'Complete the previous exercise first');
    }
  }
}
