import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { LayoutComponent } from '../../shared/layout/layout.component';
import { ApiService } from '../../core/services/api.service';
import { Category } from '../../core/models';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatTabsModule, MatListModule, MatProgressSpinnerModule, LayoutComponent],
  template: `
    <app-layout>
      <div class="page-header">
        <h1>分类管理</h1>
        <button mat-raised-button color="primary"><mat-icon>add</mat-icon> 新增分类</button>
      </div>
      @if (loading) {
        <div class="loading-container"><mat-spinner></mat-spinner></div>
      } @else {
        <mat-card>
          <mat-tab-group>
            <mat-tab label="支出分类">
              <mat-list>
                @for (c of expenseCategories; track c.id) {
                  <mat-list-item>
                    <mat-icon matListItemIcon [style.color]="c.color">{{ c.icon || 'category' }}</mat-icon>
                    <span matListItemTitle>{{ c.name }}</span>
                    <button mat-icon-button (click)="deleteCategory(c.id!)"><mat-icon>delete</mat-icon></button>
                  </mat-list-item>
                }
                @empty { <p class="text-center">暂无支出分类</p> }
              </mat-list>
            </mat-tab>
            <mat-tab label="收入分类">
              <mat-list>
                @for (c of incomeCategories; track c.id) {
                  <mat-list-item>
                    <mat-icon matListItemIcon [style.color]="c.color">{{ c.icon || 'category' }}</mat-icon>
                    <span matListItemTitle>{{ c.name }}</span>
                    <button mat-icon-button (click)="deleteCategory(c.id!)"><mat-icon>delete</mat-icon></button>
                  </mat-list-item>
                }
                @empty { <p class="text-center">暂无收入分类</p> }
              </mat-list>
            </mat-tab>
          </mat-tab-group>
        </mat-card>
      }
    </app-layout>
  `
})
export class CategoriesComponent implements OnInit {
  expenseCategories: Category[] = [];
  incomeCategories: Category[] = [];
  loading = true;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void { this.loadCategories(); }

  loadCategories(): void {
    this.apiService.getCategories().subscribe({
      next: (cats) => {
        this.expenseCategories = cats.filter(c => c.type === 'EXPENSE');
        this.incomeCategories = cats.filter(c => c.type === 'INCOME');
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  deleteCategory(id: number): void {
    if (confirm('确定删除？')) {
      this.apiService.deleteCategory(id).subscribe(() => this.loadCategories());
    }
  }
}