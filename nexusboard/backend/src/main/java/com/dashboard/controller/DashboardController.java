package com.dashboard.controller;

import com.dashboard.model.DashboardLayout;
import com.dashboard.model.Widget;
import com.dashboard.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class DashboardController {

    @Autowired private DashboardService dashboardService;

    @PostMapping("/dashboard/layout")
    public ResponseEntity<DashboardLayout> saveLayout(@RequestBody Map<String,String> body) {
        return ResponseEntity.ok(dashboardService.saveLayout(body.get("layoutJson")));
    }

    @GetMapping("/dashboard/layout")
    public ResponseEntity<DashboardLayout> getLayout() {
        DashboardLayout l = dashboardService.getLayout();
        return l == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(l);
    }

    @GetMapping("/widgets")
    public ResponseEntity<List<Widget>> getWidgets() {
        return ResponseEntity.ok(dashboardService.getAllWidgets());
    }

    @PostMapping("/widgets")
    public ResponseEntity<Widget> createWidget(@RequestBody Widget w) {
        return ResponseEntity.status(HttpStatus.CREATED).body(dashboardService.createWidget(w));
    }

    @PutMapping("/widgets/{id}")
    public ResponseEntity<Widget> updateWidget(@PathVariable Long id, @RequestBody Widget w) {
        return ResponseEntity.ok(dashboardService.updateWidget(id, w));
    }

    @DeleteMapping("/widgets/{id}")
    public ResponseEntity<Map<String,String>> deleteWidget(@PathVariable Long id) {
        dashboardService.deleteWidget(id);
        return ResponseEntity.ok(Map.of("message","Widget deleted"));
    }
}
