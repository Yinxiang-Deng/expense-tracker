import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { LayoutComponent } from '../../shared/layout/layout.component';
import { ApiService } from '../../core/services/api.service';
import { Budget } from '../../core/models';

@Component({
  selector: 'app-budgets',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule, MatProgressSpinnerModule, LayoutComponent],
  template: `
    <app-layout>
      <div class="page-header">
        <h1>预算管理</h1>
        <button mat-raised-button color="primary"><mat-icon>add</mat-icon> 设置预算</button>
      </div>
      @if (loading) {
        <div class="loading-container"><mat-spinner></mat-spinner></div>
      } @else {
        <div class="card-grid">
          @for (b of budgets; track b.id) {
            <mat-card>
              <mat-card-header>
                <mat-card-title>{{ b.categoryName }}</mat-card-title>
                <mat-card-subtitle>{{ b.year }}年{{ b.month }}月</mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                <div class="budget-info">
                  <span>已用: ¥{{ b.spentAmount || 0 | number:'1.2-2' }}</span>
                  <span>预算: ¥{{ b.amount | number:'1.2-2' }}</span>
                </div>
                <mat-progress-bar [value]="b.percentage || 0" [color]="(b.percentage || 0) > 80 ? 'warn' : 'primary'"></mat-progress-bar>
                <div class="percentage">{{ b.percentage || 0 | number:'1.1-1' }}%</div>
              </mat-card-content>
              <mat-card-actions>
                <button mat-icon-button (click)="deleteBudget(b.id!)"><mat-icon>delete</mat-icon></button>
              </mat-card-actions>
            </mat-card>
          }
          @empty {
            <mat-card><div class="empty-state"><mat-icon>savings</mat-icon><p>暂无预算</p></div></mat-card>
          }
        </div>
      }
    </app-layout>
  `,
  styles: [`
    .budget-info { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
    .percentage { text-align: right; margin-top: 4px; font-size: 12px; color: #666; }
  `]
})
export class BudgetsComponent implements OnInit {
  budgets: Budget[] = [];
  loading = true;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void { this.loadBudgets(); }

  loadBudgets(): void {
    const now = new Date();
    this.apiService.getBudgets(now.getFullYear(), now.getMonth() + 1).subscribe({
      next: (b) => { this.budgets = b; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  deleteBudget(id: number): void {
    if (confirm('确定删除？')) {
      this.apiService.deleteBudget(id).subscribe(() => this.loadBudgets());
    }
  }
}