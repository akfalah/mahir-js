import { db } from '../applications/database';

import { JwtPayload } from '../models/auth.model';

import {
  ModuleProgressResponse,
  MaterialProgressResponse,
  ExerciseProgressResponse,
  toModuleProgressResponse,
  toMaterialProgressResponse,
  toExerciseProgressResponse,
} from '../models/progress.model';

export class ProgressService {
  static async getOverview(user: JwtPayload) {
    const userId = user.id;

    const [
      totalModules,
      totalMaterials,
      totalExercises,
      completedModules,
      completedMaterials,
      completedExercises,
    ] = await Promise.all([
      db.module.count({ where: { isPublished: true } }),
      db.material.count({
        where: { isPublished: true, module: { isPublished: true } },
      }),
      db.exercise.count({ where: { isPublished: true } }),
      db.moduleProgress.count({
        where: { userId, isCompleted: true, module: { isPublished: true } },
      }),
      db.materialProgress.count({
        where: { userId, isCompleted: true, material: { isPublished: true } },
      }),
      db.exerciseProgress.count({
        where: { userId, isCompleted: true, exercise: { isPublished: true } },
      }),
    ]);

    const total = totalMaterials + totalExercises;
    const done = completedMaterials + completedExercises;

    return {
      modules: { completed: completedModules, total: totalModules },
      materials: { completed: completedMaterials, total: totalMaterials },
      exercises: { completed: completedExercises, total: totalExercises },
      percentage: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  }

  static async getModuleProgress(
    user: JwtPayload,
  ): Promise<ModuleProgressResponse[]> {
    const progress = await db.moduleProgress.findMany({
      where: { userId: user.id },
      orderBy: { module: { order: 'asc' } },
    });

    return progress.map(toModuleProgressResponse);
  }

  static async getMaterialProgress(
    user: JwtPayload,
    moduleId?: number,
  ): Promise<MaterialProgressResponse[]> {
    const progress = await db.materialProgress.findMany({
      where: { userId: user.id, ...(moduleId && { material: { moduleId } }) },
      orderBy: { material: { order: 'asc' } },
    });

    return progress.map(toMaterialProgressResponse);
  }

  static async getExerciseProgress(
    user: JwtPayload,
    materialId?: number,
  ): Promise<ExerciseProgressResponse[]> {
    const progress = await db.exerciseProgress.findMany({
      where: {
        userId: user.id,
        ...(materialId && { exercise: { materialId } }),
      },
      orderBy: { exercise: { order: 'asc' } },
    });

    return progress.map(toExerciseProgressResponse);
  }

  static async updateOnSubmissionPassed(
    userId: number,
    exerciseId: number,
  ): Promise<void> {
    const now = new Date();

    await db.exerciseProgress.upsert({
      where: { userId_exerciseId: { userId, exerciseId } },
      update: { isCompleted: true, completedAt: now },
      create: {
        userId,
        exerciseId,
        isCompleted: true,
        completedAt: now,
      },
    });

    const currentExercise = await db.exercise.findUnique({
      where: { id: exerciseId },
    });

    if (currentExercise) {
      const nextExercise = await db.exercise.findFirst({
        where: {
          materialId: currentExercise.materialId,
          order: currentExercise.order + 1,
        },
      });

      if (nextExercise) {
        await db.exerciseProgress.upsert({
          where: {
            userId_exerciseId: { userId, exerciseId: nextExercise.id },
          },
          update: {},
          create: { userId, exerciseId: nextExercise.id },
        });
      } else {
        await db.materialProgress.upsert({
          where: {
            userId_materialId: {
              userId,
              materialId: currentExercise.materialId,
            },
          },
          update: { isCompleted: true, completedAt: now },
          create: {
            userId,
            materialId: currentExercise.materialId,
            isCompleted: true,
            completedAt: now,
          },
        });

        const currentMaterial = await db.material.findUnique({
          where: { id: currentExercise.materialId },
        });

        if (currentMaterial) {
          const nextMaterial = await db.material.findFirst({
            where: {
              moduleId: currentMaterial.moduleId,
              order: currentMaterial.order + 1,
            },
          });

          if (nextMaterial) {
            await db.materialProgress.upsert({
              where: {
                userId_materialId: { userId, materialId: nextMaterial.id },
              },
              update: {},
              create: { userId, materialId: nextMaterial.id },
            });

            const firstExercise = await db.exercise.findFirst({
              where: { materialId: nextMaterial.id },
              orderBy: { order: 'asc' },
            });

            if (firstExercise) {
              await db.exerciseProgress.upsert({
                where: {
                  userId_exerciseId: {
                    userId,
                    exerciseId: firstExercise.id,
                  },
                },
                update: {},
                create: {
                  userId,
                  exerciseId: firstExercise.id,
                },
              });
            }
          } else {
            await db.moduleProgress.upsert({
              where: {
                userId_moduleId: {
                  userId,
                  moduleId: currentMaterial.moduleId,
                },
              },
              update: { isCompleted: true, completedAt: now },
              create: {
                userId,
                moduleId: currentMaterial.moduleId,
                isCompleted: true,
                completedAt: now,
              },
            });

            const currentModule = await db.module.findUnique({
              where: { id: currentMaterial.moduleId },
            });

            if (currentModule) {
              const nextModule = await db.module.findFirst({
                where: { order: currentModule.order + 1 },
              });

              if (nextModule) {
                await db.moduleProgress.upsert({
                  where: {
                    userId_moduleId: { userId, moduleId: nextModule.id },
                  },
                  update: {},
                  create: {
                    userId,
                    moduleId: nextModule.id,
                  },
                });

                const firstMaterial = await db.material.findFirst({
                  where: { moduleId: nextModule.id },
                  orderBy: { order: 'asc' },
                });

                if (firstMaterial) {
                  await db.materialProgress.upsert({
                    where: {
                      userId_materialId: {
                        userId,
                        materialId: firstMaterial.id,
                      },
                    },
                    update: {},
                    create: {
                      userId,
                      materialId: firstMaterial.id,
                    },
                  });

                  const firstExercise = await db.exercise.findFirst({
                    where: { materialId: firstMaterial.id },
                    orderBy: { order: 'asc' },
                  });

                  if (firstExercise) {
                    await db.exerciseProgress.upsert({
                      where: {
                        userId_exerciseId: {
                          userId,
                          exerciseId: firstExercise.id,
                        },
                      },
                      update: {},
                      create: {
                        userId,
                        exerciseId: firstExercise.id,
                      },
                    });
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}
