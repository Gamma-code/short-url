import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment, PaymentStatus } from './entities/payment.entity';
import { Subscription } from '../subscriptions/entities/subscription.entity';
import { User } from '../users/entities/user.entity';
import { CreatePaymentDto, UpdatePaymentStatusDto } from './dto/payment.dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Subscription)
    private readonly subscriptionRepo: Repository<Subscription>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  private serialize(p: Payment) {
    return {
      id: p.id,
      amount: p.amount,
      currency: p.currency,
      status: p.status,
      provider: p.provider,
      providerPaymentId: p.providerPaymentId,
      paidAt: p.paidAt,
      userId: p.userId,
      subscriptionId: p.subscriptionId,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    };
  }

  private async findUserByEmail(email: string): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { email: email.toLowerCase() },
    });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async create(dto: CreatePaymentDto) {
    const user = await this.findUserByEmail(dto.email);

    let subscriptionId: string | null = null;
    if (dto.subscriptionId) {
      const subscription = await this.subscriptionRepo.findOne({
        where: { id: dto.subscriptionId },
      });
      if (!subscription) throw new NotFoundException('Suscripción no encontrada');
      if (subscription.userId !== user.id) {
        throw new BadRequestException('La suscripción no pertenece al usuario indicado');
      }
      subscriptionId = subscription.id;
    }

    const status = dto.status ?? PaymentStatus.PAID;
    const payment = this.paymentRepo.create({
      userId: user.id,
      subscriptionId,
      amount: dto.amount.toFixed(2),
      currency: (dto.currency ?? 'MXN').toUpperCase(),
      status,
      provider: dto.provider ?? null,
      providerPaymentId: dto.providerPaymentId ?? null,
      paidAt:
        dto.paidAt !== undefined
          ? new Date(dto.paidAt)
          : status === PaymentStatus.PAID
            ? new Date()
            : null,
    });

    await this.paymentRepo.save(payment);
    return this.serialize(payment);
  }

  async listByUserEmail(email: string) {
    const user = await this.findUserByEmail(email);
    const payments = await this.paymentRepo.find({
      where: { userId: user.id },
      order: { createdAt: 'DESC' },
    });
    return payments.map((p) => this.serialize(p));
  }

  async getById(id: string) {
    const payment = await this.paymentRepo.findOne({ where: { id } });
    if (!payment) throw new NotFoundException('Pago no encontrado');
    return this.serialize(payment);
  }

  async updateStatus(id: string, dto: UpdatePaymentStatusDto) {
    const payment = await this.paymentRepo.findOne({ where: { id } });
    if (!payment) throw new NotFoundException('Pago no encontrado');

    payment.status = dto.status;
    if (dto.paidAt !== undefined) {
      payment.paidAt = dto.paidAt === null ? null : new Date(dto.paidAt);
    } else if (dto.status === PaymentStatus.PAID && !payment.paidAt) {
      payment.paidAt = new Date();
    }

    await this.paymentRepo.save(payment);
    return this.serialize(payment);
  }
}
