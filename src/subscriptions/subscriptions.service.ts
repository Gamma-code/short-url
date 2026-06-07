import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Subscription,
  SubscriptionPlan,
  SubscriptionStatus,
} from './entities/subscription.entity';
import { User } from '../users/entities/user.entity';
import { CreateSubscriptionDto, UpdateSubscriptionDto } from './dto/subscription.dto';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptionRepo: Repository<Subscription>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  private serialize(s: Subscription) {
    return {
      id: s.id,
      plan: s.plan,
      status: s.status,
      startsAt: s.startsAt,
      endsAt: s.endsAt,
      userId: s.userId,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    };
  }

  private async findUserByEmail(email: string): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { email: email.toLowerCase() },
    });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async create(dto: CreateSubscriptionDto) {
    const user = await this.findUserByEmail(dto.email);

    const subscription = this.subscriptionRepo.create({
      userId: user.id,
      plan: dto.plan ?? SubscriptionPlan.FREE,
      status: dto.status ?? SubscriptionStatus.ACTIVE,
      startsAt: dto.startsAt ? new Date(dto.startsAt) : new Date(),
      endsAt: dto.endsAt ? new Date(dto.endsAt) : null,
    });

    await this.subscriptionRepo.save(subscription);
    return this.serialize(subscription);
  }

  async listByUserEmail(email: string) {
    const user = await this.findUserByEmail(email);
    const subscriptions = await this.subscriptionRepo.find({
      where: { userId: user.id },
      order: { createdAt: 'DESC' },
    });
    return subscriptions.map((s) => this.serialize(s));
  }

  async getById(id: string) {
    const subscription = await this.subscriptionRepo.findOne({ where: { id } });
    if (!subscription) throw new NotFoundException('Suscripción no encontrada');
    return this.serialize(subscription);
  }

  async update(id: string, dto: UpdateSubscriptionDto) {
    const subscription = await this.subscriptionRepo.findOne({ where: { id } });
    if (!subscription) throw new NotFoundException('Suscripción no encontrada');

    if (dto.plan !== undefined) subscription.plan = dto.plan;
    if (dto.status !== undefined) subscription.status = dto.status;
    if (dto.startsAt !== undefined)
      subscription.startsAt = dto.startsAt ? new Date(dto.startsAt) : null;
    if (dto.endsAt !== undefined)
      subscription.endsAt = dto.endsAt ? new Date(dto.endsAt) : null;

    await this.subscriptionRepo.save(subscription);
    return this.serialize(subscription);
  }

  async cancel(id: string) {
    const subscription = await this.subscriptionRepo.findOne({ where: { id } });
    if (!subscription) throw new NotFoundException('Suscripción no encontrada');

    subscription.status = SubscriptionStatus.CANCELED;
    subscription.endsAt = new Date();
    await this.subscriptionRepo.save(subscription);
    return this.serialize(subscription);
  }
}
