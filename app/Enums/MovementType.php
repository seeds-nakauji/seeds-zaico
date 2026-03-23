<?php

namespace App\Enums;

enum MovementType: string
{
    case StockIn = 'stock_in';
    case StockOut = 'stock_out';
    case Loan = 'loan';
    case LoanReturn = 'return';
    case Adjust = 'adjust';
    case Dispose = 'dispose';
    case Transfer = 'transfer';
    case StocktakeAdjust = 'stocktake_adjust';
}
