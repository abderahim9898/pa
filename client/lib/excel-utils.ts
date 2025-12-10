import * as XLSX from 'xlsx';
import { Employee } from '@shared/api';

export interface ExcelEmployeeRow {
  matricule?: string;
  'full name'?: string;
  'nome'?: string;
  'prenome'?: string;
  'first name'?: string;
  'last name'?: string;
  'date of birth'?: string;
  'date de naissence'?: string;
  'cin number'?: string;
  'n° cin'?: string;
  'address'?: string;
  'adresse'?: string;
  'cin expiration date'?: string;
  'date expire cin'?: string;
  'email'?: string;
  'phone'?: string;
  'department'?: string;
  'contract type'?: string;
  'monthly salary'?: string | number;
  'daily salary'?: string | number;
  'status'?: string;
  'start date'?: string;
}

export function parseExcelFile(file: File): Promise<ExcelEmployeeRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, {
          header: 1,
          defval: '',
        }) as any[];

        if (jsonData.length < 2) {
          reject(new Error('Excel file must contain at least a header row and one data row'));
          return;
        }

        const headers = (jsonData[0] as string[]).map((h) =>
          h?.toString().toLowerCase().trim() || ''
        );

        const rows: ExcelEmployeeRow[] = [];
        for (let i = 1; i < jsonData.length; i++) {
          const row = jsonData[i];
          if (!row || (Array.isArray(row) && row.every((cell) => !cell))) {
            continue;
          }

          const employeeRow: ExcelEmployeeRow = {};
          headers.forEach((header, index) => {
            if (header) {
              employeeRow[header as keyof ExcelEmployeeRow] = row[index] || '';
            }
          });

          if (
            employeeRow.matricule ||
            employeeRow['full name'] ||
            employeeRow.nome ||
            employeeRow.prenome ||
            employeeRow.email
          ) {
            rows.push(employeeRow);
          }
        }

        resolve(rows);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsBinaryString(file);
  });
}

export function mapExcelRowToEmployee(row: ExcelEmployeeRow): Partial<Employee> {
  const getFullName = (): string => {
    const firstName = row['prenome'] || row['first name'] || '';
    const lastName = row['nome'] || row['last name'] || '';
    const fullName = row['full name'] || '';

    if (fullName) return fullName;
    if (firstName || lastName) {
      return `${lastName} ${firstName}`.trim();
    }
    return '';
  };

  const parseDate = (dateStr: string | number | undefined): string => {
    if (!dateStr) return '';
    if (typeof dateStr === 'number') {
      const date = XLSX.utils.excelDateToJS(dateStr);
      return date.toISOString().split('T')[0];
    }
    const parsed = new Date(dateStr.toString());
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().split('T')[0];
    }
    return dateStr.toString();
  };

  const parseSalary = (salary: string | number | undefined): number => {
    if (!salary) return 0;
    const num = typeof salary === 'number' ? salary : parseFloat(salary.toString().replace(/[^\d.-]/g, ''));
    return isNaN(num) ? 0 : num;
  };

  return {
    matricule: (row.matricule || '').toString().trim(),
    fullName: getFullName(),
    firstName: (row['prenome'] || row['first name'] || '').toString().trim() || undefined,
    lastName: (row['nome'] || row['last name'] || '').toString().trim() || undefined,
    dateOfBirth: parseDate(row['date de naissence'] || row['date of birth']),
    cinNumber: (row['n° cin'] || row['cin number'] || '').toString().trim() || undefined,
    cinExpirationDate: parseDate(row['date expire cin'] || row['cin expiration date']),
    address: (row['adresse'] || row['address'] || '').toString().trim() || undefined,
    email: (row['email'] || '').toString().trim(),
    phone: (row['phone'] || '').toString().trim() || undefined,
    department: (row['department'] || '').toString().trim() || 'Engineering',
    contractType: ((row['contract type'] || 'CDI').toString().trim() as any) || 'CDI',
    monthlySalary: parseSalary(row['monthly salary']),
    dailySalary: parseSalary(row['daily salary']),
    status: ((row['status'] || 'active').toString().toLowerCase() as any) || 'active',
    startDate: parseDate(row['start date']),
    benefits: [],
    deductions: [],
  };
}
