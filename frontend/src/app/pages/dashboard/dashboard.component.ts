import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { LayoutComponent } from '../../shared/layout/layout.component';
import { ApiService } from '../../core/services/api.service';
import { Statistics, Transaction } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    LayoutComponent
  ],
  template: `
    <app-layout>
      <div class="dashboard">
        <div class="page-header">
          <h1>仪表盘</h1>
        </div>

        @if (loading) {
          <div class="loading-container">
            <mat-spinner></mat-spinner>
          </div>
        } @else {
          <!-- 统计卡片 -->
          <div class="card-grid mb-16">
            <mat-card class="stat-card">
              <div class="stat-label">本月收入</div>
              <div class="stat-value income">¥{{ statistics?.totalIncome | number:'1.2-2' }}</div>
            </mat-card>
            <mat-card class="stat-card">
              <div class="stat-label">本月支出</div>
              <div class="stat-value expense">¥{{ statistics?.totalExpense | number:'1.2-2' }}</div>
            </mat-card>
            <mat-card class="stat-card">
              <div class="stat-label">本月结余</div>
              <div class="stat-value balance">¥{{ statistics?.balance | number:'1.2-2' }}</div>
            </mat-card>
          </div>

          <!-- 分类支出统计 -->
          <mat-card class="mb-16">
            <mat-card-header>
              <mat-card-title>支出分类统计</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              @if (statistics?.categoryStats?.length) {
                <div class="category-list">
                  @for (cat of statistics!.categoryStats!; track cat.categoryId) {
                    <div class="category-item">
                      <div class="category-info">
                        <mat-icon [style.color]="cat.color">{{ cat.icon || 'category' }}</mat-icon>
                        <span>{{ cat.categoryName }}</span>
                      </div>
                      <div class="category-amount">
                        <span class="amount">¥{{ cat.amount | number:'1.2-2' }}</span>
                        <span class="percentage">{{ cat.percentage | number:'1.1-1' }}%</span>
                      </div>
                      <div class="progress-bar">
                        <div class="progress" [style.width.%]="cat.percentage" [style.background-color]="cat.color"></div>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <div class="empty-state">
                  <mat-icon>pie_chart</mat-icon>
                  <p>暂无支出数据</p>
                </div>
              }
            </mat-card-content>
          </mat-card>

          <!-- 最近交易 -->
          <mat-card>
            <mat-card-header>
              <mat-card-title>最近交易</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              @if (recentTransactions.length > 0) {
                <div class="transaction-list">
                  @for (t of recentTransactions; track t.id) {
                    <div class="transaction-item">
                      <div class="transaction-info">
                        <mat-icon [style.color]="t.categoryColor">{{ t.categoryIcon || 'receipt' }}</mat-icon>
                        <div>
                          <div class="transaction-category">{{ t.categoryName }}</div>
                          <div class="transaction-desc">{{ t.description || '-' }}</div>
                        </div>
                      </div>
                      <div class="transaction-amount" [class.income]="t.type === 'INCOME'" [class.expense]="t.type === 'EXPENSE'">
                        {{ t.type === 'INCOME' ? '+' : '-' }}¥{{ t.amount | number:'1.2-2' }}
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <div class="empty-state">
                  <mat-icon>receipt_long</mat-icon>
                  <p>暂无交易记录</p>
                </div>
              }
            </mat-card-content>
          </mat-card>
        }
      </div>
    </app-layout>
  `,
  styles: [`
    .dashboard {
      max-width: 1200px;
      margin: 0 auto;
    }

    .category-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .category-item {
      .category-info {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;
      }

      .category-amount {
        display: flex;
        justify-content: space-between;
        font-size: 14px;
        margin-bottom: 4px;

        .percentage {
          color: #666;
        }
      }

      .progress-bar {
        height: 8px;
        background-color: #e0e0e0;
        border-radius: 4px;
        overflow: hidden;

        .progress {
          height: 100%;
          border-radius: 4px;
          transition: width 0.3s ease;
        }
      }
    }

    .transaction-list {
      display: flex;
      flex-direction: column;
    }

    .transaction-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      .transaction-info {
        display: flex;
        align-items: center;
        gap: 12px;

        .transaction-category {
          font-weight: 500;
        }

        .transaction-desc {
          font-size: 12px;
          color: #666;
        }
      }

      .transaction-amount {
        font-weight: 500;
        font-size: 16px;

        &.income {
          color: #4caf50;
        }

        &.expense {
          color: #f44336;
        }
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  statistics: Statistics | null = null;
  recentTransactions: Transaction[] = [];
  loading = true;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    this.apiService.getMonthlyStatistics(year, month).subscribe({
      next: (stats) => {
        this.statistics = stats;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });

    this.apiService.getTransactions(0, 5).subscribe({
      next: (page) => {
        this.recentTransactions = page.content;
      }
    });
  }
}