import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto, UpdateSubscriptionDto } from './dto/subscription.dto';

@Controller('api/subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  // GET /api/subscriptions?email=user@example.com
  @Get()
  list(@Query('email') email: string) {
    return this.subscriptionsService.listByUserEmail(email);
  }

  // POST /api/subscriptions
  @Post()
  create(@Body() dto: CreateSubscriptionDto) {
    return this.subscriptionsService.create(dto);
  }

  // GET /api/subscriptions/:id
  @Get(':id')
  getById(@Param('id') id: string) {
    return this.subscriptionsService.getById(id);
  }

  // PATCH /api/subscriptions/:id
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateSubscriptionDto) {
    return this.subscriptionsService.update(id, dto);
  }

  // PATCH /api/subscriptions/:id/cancel
  @Patch(':id/cancel')
  cancel(@Param('id') id: string) {
    return this.subscriptionsService.cancel(id);
  }
}
