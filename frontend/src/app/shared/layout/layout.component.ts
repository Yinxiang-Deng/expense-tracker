import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule
  ],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav mode="side" opened class="sidenav">
        <div class="logo">
          <mat-icon>account_balance_wallet</mat-icon>
          <span>记账本</span>
        </div>
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>仪表盘</span>
          </a>
          <a mat-list-item routerLink="/transactions" routerLinkActive="active">
            <mat-icon matListItemIcon>receipt_long</mat-icon>
            <span matListItemTitle>记账</span>
          </a>
          <a mat-list-item routerLink="/categories" routerLinkActive="active">
            <mat-icon matListItemIcon>category</mat-icon>
            <span matListItemTitle>分类管理</span>
          </a>
          <a mat-list-item routerLink="/budgets" routerLinkActive="active">
            <mat-icon matListItemIcon>savings</mat-icon>
            <span matListItemTitle>预算</span>
          </a>
          <a mat-list-item routerLink="/statistics" routerLinkActive="active">
            <mat-icon matListItemIcon>bar_chart</mat-icon>
            <span matListItemTitle>统计</span>
          </a>
        </mat-nav-list>
        <div class="sidenav-footer">
          <button mat-button color="warn" (click)="logout()">
            <mat-icon>logout</mat-icon>
            退出登录
          </button>
        </div>
      </mat-sidenav>

      <mat-sidenav-content class="content">
        <mat-toolbar color="primary">
          <span>{{ currentUser()?.username || '记账本' }}</span>
        </mat-toolbar>
        <main class="main-content">
          <ng-content></ng-content>
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .sidenav-container {
      height: 100vh;
    }

    .sidenav {
      width: 240px;
      display: flex;
      flex-direction: column;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 16px;
      font-size: 20px;
      font-weight: 500;
      border-bottom: 1px solid #e0e0e0;

      mat-icon {
        color: #3f51b5;
      }
    }

    mat-nav-list {
      flex: 1;
    }

    .active {
      background-color: rgba(63, 81, 181, 0.1);
    }

    .sidenav-footer {
      padding: 16px;
      border-top: 1px solid #e0e0e0;
    }

    .content {
      display: flex;
      flex-direction: column;
    }

    .main-content {
      flex: 1;
      padding: 24px;
      overflow-y: auto;
    }
  `]
})
export class LayoutComponent {
  currentUser = this.authService.currentUser;

  constructor(private authService: AuthService) {}

  logout(): void {
    this.authService.logout();
  }
}