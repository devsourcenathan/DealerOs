<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Client;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ClientController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            Client::where('organization_id', $request->user()->organization_id)
                ->orderBy('name')
                ->get()
        );
    }

    public function show(Request $request, Client $client)
    {
        if ($client->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        return response()->json($client->load('orders'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:50',
            'address' => 'nullable|string',
            'city' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
            'status' => ['nullable', 'string', Rule::in(Client::STATUSES)],
        ]);

        $client = Client::create([
            'organization_id' => $request->user()->organization_id,
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'address' => $request->address,
            'city' => $request->city,
            'notes' => $request->notes,
            'status' => $request->input('status', 'active'),
        ]);

        return response()->json($client, 201);
    }

    public function update(Request $request, Client $client)
    {
        if ($client->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:50',
            'address' => 'nullable|string',
            'city' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
            'status' => ['nullable', 'string', Rule::in(Client::STATUSES)],
        ]);

        $client->update($request->only(['name', 'email', 'phone', 'address', 'city', 'notes', 'status']));

        return response()->json($client);
    }

    public function destroy(Request $request, Client $client)
    {
        if ($client->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $client->delete();

        return response()->noContent();
    }
}
