import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { LayoutComponent } from '../../shared/layout/layout.component';
import { ApiService } from '../../core/services/api.service';
import { Statistics, TransactionType } from '../../core/models';

@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatIconModule, MatButtonToggleModule, MatProgressSpinnerModule, LayoutComponent],
  template: `
    <app-layout>
      <div class="page-header">
        <h1>统计分析</h1>
        <mat-button-toggle-group [(ngModel)]="selectedType" (change)="loadStatistics()">
          <mat-button-toggle value="EXPENSE">支出</mat-button-toggle>
          <mat-button-toggle value="INCOME">收入</mat-button-toggle>
        </mat-button-toggle-group>
      </div>
      @if (loading) {
        <div class="loading-container"><mat-spinner></mat-spinner></div>
      } @else {
        <div class="card-grid mb-16">
          <mat-card class="stat-card">
            <div class="stat-label">总收入</div>
            <div class="stat-value income">¥{{ statistics?.totalIncome | number:'1.2-2' }}</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-label">总支出</div>
            <div class="stat-value expense">¥{{ statistics?.totalExpense | number:'1.2-2' }}</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-label">结余</div>
            <div class="stat-value balance">¥{{ statistics?.balance | number:'1.2-2' }}</div>
          </mat-card>
        </div>

        <mat-card>
          <mat-card-header>
            <mat-card-title>{{ selectedType === 'EXPENSE' ? '支出' : '收入' }}分类统计</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            @if (statistics?.categoryStats?.length) {
              <div class="category-stats">
                @for (cat of statistics!.categoryStats!; track cat.categoryId) {
                  <div class="category-row">
                    <div class="category-info">
                      <mat-icon [style.color]="cat.color">{{ cat.icon || 'category' }}</mat-icon>
                      <span>{{ cat.categoryName }}</span>
                    </div>
                    <div class="category-data">
                      <span class="amount">¥{{ cat.amount | number:'1.2-2' }}</span>
                      <span class="percentage">{{ cat.percentage | number:'1.1-1' }}%</span>
                    </div>
                    <div class="bar-container">
                      <div class="bar" [style.width.%]="cat.percentage" [style.background-color]="cat.color || '#3f51b5'"></div>
                    </div>
                  </div>
                }
              </div>
            } @else {
              <div class="empty-state">
                <mat-icon>bar_chart</mat-icon>
                <p>暂无数据</p>
              </div>
            }
          </mat-card-content>
        </mat-card>
      }
    </app-layout>
  `,
  styles: [`
    .category-stats { display: flex; flex-direction: column; gap: 16px; }
    .category-row { display: flex; flex-direction: column; gap: 4px; }
    .category-info { display: flex; align-items: center; gap: 8px; }
    .category-data { display: flex; justify-content: space-between; font-size: 14px; }
    .category-data .percentage { color: #666; }
    .bar-container { height: 8px; background: #e0e0e0; border-radius: 4px; overflow: hidden; }
    .bar { height: 100%; border-radius: 4px; transition: width 0.3s ease; }
  `]
})
export class StatisticsComponent implements OnInit {
  statistics: Statistics | null = null;
  selectedType: TransactionType = 'EXPENSE';
  loading = true;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void { this.loadStatistics(); }

  loadStatistics(): void {
    this.loading = true;
    const now = new Date();
    this.apiService.getMonthlyStatistics(now.getFullYear(), now.getMonth() + 1).subscribe({
      next: (stats) => {
        this.statistics = {
          ...stats,
          categoryStats: stats.categoryStats?.filter(c => 
            (this.selectedType === 'EXPENSE' && c.amount > 0) || 
            (this.selectedType === 'INCOME' && c.amount > 0)
          ) || []
        };
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }
}