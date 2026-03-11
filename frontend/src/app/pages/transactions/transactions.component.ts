import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatRadioModule } from '@angular/material/radio';
import { LayoutComponent } from '../../shared/layout/layout.component';
import { ApiService } from '../../core/services/api.service';
import { Transaction, Page, Category } from '../../core/models';

@Component({
  selector: 'app-transaction-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatDatepickerModule, MatNativeDateModule, MatButtonModule, MatRadioModule],
  template: `
    <h2 mat-dialog-title>{{ isEdit ? '编辑记录' : '新增记录' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form">
        <mat-radio-group formControlName="type" class="type-group">
          <mat-radio-button value="EXPENSE">支出</mat-radio-button>
          <mat-radio-button value="INCOME">收入</mat-radio-button>
        </mat-radio-group>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>分类</mat-label>
          <mat-select formControlName="categoryId" required>
            @for (cat of filteredCategories; track cat.id) {
              <mat-option [value]="cat.id">{{ cat.name }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>金额</mat-label>
          <input matInput type="number" formControlName="amount" required>
          <span matPrefix>¥&nbsp;</span>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>日期</mat-label>
          <input matInput [matDatepicker]="picker" formControlName="transactionDate" required>
          <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
          <mat-datepicker #picker></mat-datepicker>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>描述</mat-label>
          <textarea matInput formControlName="description" rows="2"></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>取消</button>
      <button mat-raised-button color="primary" [disabled]="form.invalid" (click)="save()">保存</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .type-group { display: flex; gap: 16px; margin-bottom: 16px; }
    .full-width { width: 100%; }
    mat-dialog-content { min-width: 300px; }
  `]
})
export class TransactionDialogComponent implements OnInit {
  form: FormGroup;
  categories: Category[] = [];
  filteredCategories: Category[] = [];
  isEdit = false;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<TransactionDialogComponent>,
    private apiService: ApiService,
    @Inject(MAT_DIALOG_DATA) public data: Transaction | null
  ) {
    this.isEdit = !!data;
    this.form = this.fb.group({
      type: [data?.type || 'EXPENSE', Validators.required],
      categoryId: [data?.categoryId || null, Validators.required],
      amount: [data?.amount || null, [Validators.required, Validators.min(0.01)]],
      transactionDate: [data ? new Date(data.transactionDate) : new Date(), Validators.required],
      description: [data?.description || '']
    });
  }

  ngOnInit(): void {
    this.apiService.getCategories().subscribe(cats => {
      this.categories = cats;
      this.filterCategories(false);
    });
    this.form.get('type')?.valueChanges.subscribe(() => this.filterCategories(true));
  }

  filterCategories(resetCategory: boolean): void {
    const type = this.form.get('type')?.value;
    this.filteredCategories = this.categories.filter(c => c.type === type);
    if (resetCategory) {
      this.form.get('categoryId')?.setValue(null);
    }
  }

  save(): void {
    if (this.form.valid) {
      const formData = this.form.value;
      const dateValue = formData.transactionDate;
      formData.transactionDate = dateValue instanceof Date 
        ? dateValue.toISOString().split('T')[0]
        : dateValue;
      if (this.isEdit && this.data) {
        formData.id = this.data.id;
      }
      this.dialogRef.close(formData);
    }
  }
}

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatTableModule, MatButtonModule, MatIconModule, MatDialogModule, MatPaginatorModule, MatProgressSpinnerModule, LayoutComponent],
  template: `
    <app-layout>
      <div class="page-header">
        <h1>记账</h1>
        <button mat-raised-button color="primary" (click)="openDialog()">
          <mat-icon>add</mat-icon> 新增记录
        </button>
      </div>
      @if (loading) {
        <div class="loading-container"><mat-spinner></mat-spinner></div>
      } @else {
        <mat-card>
          @if (transactions.length === 0) {
            <div class="empty-state">
              <mat-icon>receipt_long</mat-icon>
              <p>暂无记录，点击上方按钮新增</p>
            </div>
          } @else {
            <table mat-table [dataSource]="transactions" class="mat-mdc-table">
              <ng-container matColumnDef="date">
                <th mat-header-cell *matHeaderCellDef>日期</th>
                <td mat-cell *matCellDef="let t">{{ t.transactionDate }}</td>
              </ng-container>
              <ng-container matColumnDef="category">
                <th mat-header-cell *matHeaderCellDef>分类</th>
                <td mat-cell *matCellDef="let t">{{ t.categoryName }}</td>
              </ng-container>
              <ng-container matColumnDef="amount">
                <th mat-header-cell *matHeaderCellDef>金额</th>
                <td mat-cell *matCellDef="let t" [class]="t.type === 'INCOME' ? 'income-color' : 'expense-color'">
                  {{ t.type === 'INCOME' ? '+' : '-' }}¥{{ t.amount | number:'1.2-2' }}
                </td>
              </ng-container>
              <ng-container matColumnDef="description">
                <th mat-header-cell *matHeaderCellDef>描述</th>
                <td mat-cell *matCellDef="let t">{{ t.description || '-' }}</td>
              </ng-container>
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>操作</th>
                <td mat-cell *matCellDef="let t">
                  <button mat-icon-button color="primary" (click)="openDialog(t)"><mat-icon>edit</mat-icon></button>
                  <button mat-icon-button color="warn" (click)="deleteTransaction(t.id)"><mat-icon>delete</mat-icon></button>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>
          }
          <mat-paginator [length]="totalElements" [pageSize]="pageSize" (page)="onPageChange($event)"></mat-paginator>
        </mat-card>
      }
    </app-layout>
  `,
  styles: [`
    .empty-state { 
      text-align: center; 
      padding: 48px; 
      color: #999;
      mat-icon { font-size: 48px; width: 48px; height: 48px; }
    }
    .income-color { color: #4caf50; font-weight: 500; }
    .expense-color { color: #f44336; font-weight: 500; }
  `]
})
export class TransactionsComponent implements OnInit {
  transactions: Transaction[] = [];
  loading = true;
  displayedColumns = ['date', 'category', 'amount', 'description', 'actions'];
  totalElements = 0;
  pageSize = 20;

  constructor(private apiService: ApiService, private dialog: MatDialog) {}

  ngOnInit(): void { this.loadTransactions(0); }

  loadTransactions(page: number): void {
    this.apiService.getTransactions(page, this.pageSize).subscribe({
      next: (res: Page<Transaction>) => { 
        this.transactions = res.content; 
        this.totalElements = res.totalElements; 
        this.loading = false; 
      },
      error: () => { this.loading = false; }
    });
  }

  onPageChange(event: PageEvent): void { this.loadTransactions(event.pageIndex); }

  openDialog(transaction?: Transaction): void {
    const dialogRef = this.dialog.open(TransactionDialogComponent, {
      width: '400px',
      data: transaction || null
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (result.id) {
          // 编辑
          this.apiService.updateTransaction(result.id, result).subscribe({
            next: () => this.loadTransactions(0),
            error: (err) => alert('更新失败: ' + (err.error?.message || '未知错误'))
          });
        } else {
          // 新增
          this.apiService.createTransaction(result).subscribe({
            next: () => this.loadTransactions(0),
            error: (err) => alert('创建失败: ' + (err.error?.message || '未知错误'))
          });
        }
      }
    });
  }

  addTransaction(): void {
    this.openDialog();
  }

  deleteTransaction(id: number): void {
    if (confirm('确定删除？')) {
      this.apiService.deleteTransaction(id).subscribe(() => this.loadTransactions(0));
    }
  }
}