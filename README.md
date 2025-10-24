# Expense Tracker

A modern, professional expense tracking application built with Next.js 14, TypeScript, and Tailwind CSS. Track your personal finances with ease using this intuitive and responsive web application.

## Features

### Core Functionality
- **Add Expenses**: Record expenses with date, amount, category, and description
- **Edit & Delete**: Modify or remove existing expenses
- **Search & Filter**: Find expenses by description, category, or date range
- **Real-time Analytics**: View spending summaries and insights
- **Data Persistence**: All data is stored locally in your browser
- **Export to CSV**: Download your expense data for external analysis

### Dashboard Features
- **Summary Cards**:
  - Total spending overview
  - Current month spending
  - Top spending category
- **Visual Charts**: Pie chart showing spending distribution by category
- **Category Breakdown**: Detailed list of expenses by category with percentages

### Categories
- Food
- Transportation
- Entertainment
- Shopping
- Bills
- Other

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Date Handling**: date-fns
- **Storage**: localStorage (browser-based)

## Getting Started

### Prerequisites

- Node.js 18+ installed on your machine
- npm or yarn package manager

### Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd expense-tracker-ai
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

### Building for Production

```bash
npm run build
npm start
```

## Usage Guide

### Adding an Expense

1. Click the "Add Expense" button in the header
2. Fill in the expense details:
   - **Date**: Select when the expense occurred (cannot be in the future)
   - **Amount**: Enter the expense amount (must be greater than $0)
   - **Category**: Choose from the predefined categories
   - **Description**: Add a brief description (max 200 characters)
3. Click "Add Expense" to save

### Editing an Expense

1. Find the expense in the expense list
2. Click the "Edit" button
3. Modify the details in the form
4. Click "Update Expense" to save changes
5. Or click "Cancel" to discard changes

### Deleting an Expense

1. Find the expense in the expense list
2. Click the "Delete" button
3. Confirm the deletion in the popup dialog

### Filtering Expenses

Use the filter controls to narrow down your expense list:
- **Search**: Type in the search box to filter by description or category
- **Category**: Select a specific category or "All Categories"
- **Date Range**: Set start and/or end dates to filter by time period
- **Clear Filters**: Click to reset all filters

### Exporting Data

1. Apply any filters you want (optional)
2. Click the "Export CSV" button
3. The filtered expenses will be downloaded as a CSV file
4. Open in Excel, Google Sheets, or any spreadsheet application

## Project Structure

```
expense-tracker-ai/
├── app/
│   ├── globals.css          # Global styles and Tailwind directives
│   ├── layout.tsx            # Root layout component
│   └── page.tsx              # Main application page
├── components/
│   ├── ExpenseChart.tsx      # Pie chart visualization
│   ├── ExpenseFilters.tsx    # Filter and search controls
│   ├── ExpenseForm.tsx       # Form for adding/editing expenses
│   ├── ExpenseList.tsx       # Table displaying expenses
│   └── SummaryCards.tsx      # Dashboard summary cards
├── lib/
│   ├── analytics.ts          # Analytics and calculation utilities
│   └── storage.ts            # localStorage management
├── types/
│   └── expense.ts            # TypeScript type definitions
├── utils/
│   ├── format.ts             # Formatting utilities (currency, dates)
│   └── validation.ts         # Form validation logic
└── package.json
```

## Features in Detail

### Form Validation

The expense form includes comprehensive validation:
- Amount must be a positive number less than $1,000,000
- Date cannot be in the future
- Description is required (max 200 characters)
- Category must be selected
- Real-time error messages with field-level feedback

### Responsive Design

The application is fully responsive and works seamlessly on:
- Desktop (1024px and above)
- Tablet (768px - 1023px)
- Mobile (below 768px)

### Dark Mode Support

The application automatically adapts to your system's dark mode preference.

### Data Persistence

All expense data is stored in your browser's localStorage:
- Data persists across browser sessions
- No server required
- Privacy-focused (data never leaves your device)
- Clear browser data to reset

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

### Key Technologies

- **Next.js App Router**: Modern routing and layouts
- **TypeScript**: Type safety throughout the application
- **Tailwind CSS**: Utility-first styling with custom theme
- **Recharts**: Declarative charting library
- **date-fns**: Modern date manipulation

## Troubleshooting

### Data not persisting
- Ensure your browser allows localStorage
- Check that you're not in private/incognito mode
- Try clearing your browser cache

### Build errors
- Delete `node_modules` and `.next` folders
- Run `npm install` again
- Make sure you have Node.js 18+ installed

### Charts not displaying
- Check browser console for errors
- Ensure there is expense data to display
- Try refreshing the page

## Future Enhancements

Potential features for future versions:
- Multiple currency support
- Recurring expenses
- Budget tracking and alerts
- Income tracking
- Multiple export formats (PDF, JSON)
- Cloud sync capabilities
- Monthly/yearly reports
- Expense receipts/attachments

## License

This project is built as a demonstration application and is available for personal use.

## Support

For issues or questions, please refer to the troubleshooting section above or review the code documentation.
