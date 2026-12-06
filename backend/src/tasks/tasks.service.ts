import { Injectable, NotFoundException } from '@nestjs/common';
import { Priority } from '../ai/ai.utils';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

export interface TaskItem {
  id: number;
  userId: number;
  title: string;
  description: string;
  priority: Priority;
  completed: boolean;
  createdAt: string;
}

@Injectable()
export class TasksService {
  private readonly tasks: TaskItem[] = [
    {
      id: 1,
      userId: 1,
      title: 'Kerjakan Tugas Pendahuluan Modul 13',
      description: 'Lengkapi DTO, normalizePriority, dan parseAiPriority',
      priority: 'high',
      completed: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      userId: 1,
      title: 'Rapikan struktur folder backend dan frontend',
      description: 'Pastikan file .env backend diabaikan oleh Git',
      priority: 'medium',
      completed: true,
      createdAt: new Date().toISOString(),
    },
  ];

  private nextId = 3;

  findAllByUser(userId: number): TaskItem[] {
    return this.tasks.filter((task) => task.userId === userId);
  }

  create(userId: number, dto: CreateTaskDto): TaskItem {
    const item: TaskItem = {
      id: this.nextId++,
      userId,
      title: dto.title.trim(),
      description: dto.description?.trim() ?? '',
      priority: dto.priority ?? 'medium',
      completed: false,
      createdAt: new Date().toISOString(),
    };
    this.tasks.unshift(item);
    return item;
  }

  update(userId: number, id: number, dto: UpdateTaskDto): TaskItem {
    const task = this.tasks.find((item) => item.id === id && item.userId === userId);
    if (!task) {
      throw new NotFoundException('Task tidak ditemukan');
    }

    if (dto.title !== undefined) {
      task.title = dto.title.trim();
    }
    if (dto.description !== undefined) {
      task.description = dto.description.trim();
    }
    if (dto.priority !== undefined) {
      task.priority = dto.priority;
    }
    if (dto.completed !== undefined) {
      task.completed = dto.completed;
    }

    return task;
  }

  remove(userId: number, id: number): { deleted: boolean } {
    const index = this.tasks.findIndex((item) => item.id === id && item.userId === userId);
    if (index === -1) {
      throw new NotFoundException('Task tidak ditemukan');
    }
    this.tasks.splice(index, 1);
    return { deleted: true };
  }
}
