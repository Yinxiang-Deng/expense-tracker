import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Category,
  Transaction,
  Budget,
  Statistics,
  Page,
  TransactionType
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ========== 分类 API ==========
  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/categories`);
  }

  getCategoriesByType(type: TransactionType): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/categories/type/${type}`);
  }

  createCategory(category: Category): Observable<Category> {
    return this.http.post<Category>(`${this.baseUrl}/categories`, category);
  }

  updateCategory(id: number, category: Category): Observable<Category> {
    return this.http.put<Category>(`${this.baseUrl}/categories/${id}`, category);
  }

  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/categories/${id}`);
  }

  // ========== 交易记录 API ==========
  getTransactions(page: number = 0, size: number = 20): Observable<Page<Transaction>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<Page<Transaction>>(`${this.baseUrl}/transactions`, { params });
  }

  getTransactionsByType(type: TransactionType, page: number = 0, size: number = 20): Observable<Page<Transaction>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<Page<Transaction>>(`${this.baseUrl}/transactions/type/${type}`, { params });
  }

  getTransactionsByFilters(
    startDate?: string,
    endDate?: string,
    type?: TransactionType,
    categoryId?: number,
    page: number = 0,
    size: number = 20
  ): Observable<Page<Transaction>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    if (type) params = params.set('type', type);
    if (categoryId) params = params.set('categoryId', categoryId.toString());

    return this.http.get<Page<Transaction>>(`${this.baseUrl}/transactions/filter`, { params });
  }

  createTransaction(transaction: Transaction): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.baseUrl}/transactions`, transaction);
  }

  updateTransaction(id: number, transaction: Transaction): Observable<Transaction> {
    return this.http.put<Transaction>(`${this.baseUrl}/transactions/${id}`, transaction);
  }

  deleteTransaction(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/transactions/${id}`);
  }

  // ========== 预算 API ==========
  getBudgets(year: number, month: number): Observable<Budget[]> {
    const params = new HttpParams()
      .set('year', year.toString())
      .set('month', month.toString());
    return this.http.get<Budget[]>(`${this.baseUrl}/budgets`, { params });
  }

  createBudget(budget: Budget): Observable<Budget> {
    return this.http.post<Budget>(`${this.baseUrl}/budgets`, budget);
  }

  updateBudget(id: number, budget: Budget): Observable<Budget> {
    return this.http.put<Budget>(`${this.baseUrl}/budgets/${id}`, budget);
  }

  deleteBudget(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/budgets/${id}`);
  }

  // ========== 统计 API ==========
  getMonthlyStatistics(year: number, month: number): Observable<Statistics> {
    const params = new HttpParams()
      .set('year', year.toString())
      .set('month', month.toString());
    return this.http.get<Statistics>(`${this.baseUrl}/statistics/monthly`, { params });
  }

  getStatisticsByDateRange(startDate: string, endDate: string, type?: TransactionType): Observable<Statistics> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    if (type) params = params.set('type', type);
    return this.http.get<Statistics>(`${this.baseUrl}/statistics/range`, { params });
  }
}