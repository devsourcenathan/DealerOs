<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ExpenseController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            Expense::where('organization_id', $request->user()->organization_id)
                ->orderByDesc('expense_date')
                ->get()
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'category' => ['required', 'string', Rule::in(Expense::CATEGORIES)],
            'amount_minor' => 'required|integer|min:1',
            'expense_date' => 'required|date',
            'description' => 'nullable|string',
        ]);

        $organization = $request->user()->organization;
        $currencyCode = $organization->currency?->code;
        if (!$currencyCode) {
            return response()->json(['message' => "Aucune devise définie pour l'organisation."], 422);
        }

        $expense = Expense::create([
            'organization_id' => $organization->id,
            'category' => $request->category,
            'amount_minor' => $request->amount_minor,
            'currency_code' => $currencyCode,
            'expense_date' => $request->expense_date,
            'description' => $request->description,
        ]);

        return response()->json($expense, 201);
    }

    public function update(Request $request, Expense $expense)
    {
        if ($expense->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $request->validate([
            'category' => ['sometimes', 'required', 'string', Rule::in(Expense::CATEGORIES)],
            'amount_minor' => 'sometimes|required|integer|min:1',
            'expense_date' => 'sometimes|required|date',
            'description' => 'nullable|string',
        ]);

        $expense->update($request->only(['category', 'amount_minor', 'expense_date', 'description']));

        return response()->json($expense);
    }

    public function destroy(Request $request, Expense $expense)
    {
        if ($expense->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $expense->delete();

        return response()->noContent();
    }
}
