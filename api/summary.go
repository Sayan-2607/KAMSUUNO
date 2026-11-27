package handler

import (
	"encoding/json"
	"net/http"
)

type Entry struct {
	Contractor string `json:"contractor"`
	Agreed     int    `json:"agreed"`
	Received   int    `json:"received"`
}

// Handler is a Vercel Go function: POST /api/summary with {"entries":[...]}.
// Money is integer rupees, calculated deterministically (never by AI).
func Handler(w http.ResponseWriter, r *http.Request) {
	var in struct{ Entries []Entry `json:"entries"` }
	if r.Method != http.MethodPost || json.NewDecoder(r.Body).Decode(&in) != nil {
		http.Error(w, "POST JSON {entries:[...]} required", http.StatusBadRequest)
		return
	}
	pending := map[string]int{}
	total := 0
	for _, e := range in.Entries {
		if d := e.Agreed - e.Received; d > 0 {
			pending[e.Contractor] += d
			total += d
		}
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]any{"pendingByContractor": pending, "totalPending": total})
}
