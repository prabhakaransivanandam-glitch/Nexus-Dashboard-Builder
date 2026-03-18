package com.dashboard.service;

import com.dashboard.model.DashboardLayout;
import com.dashboard.model.Widget;
import com.dashboard.repository.DashboardLayoutRepository;
import com.dashboard.repository.WidgetRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class DashboardService {

    @Autowired private DashboardLayoutRepository dashboardLayoutRepository;
    @Autowired private WidgetRepository widgetRepository;

    public DashboardLayout saveLayout(String layoutJson) {
        Optional<DashboardLayout> ex = dashboardLayoutRepository.findFirstByUserId("admin");
        DashboardLayout layout = ex.orElse(new DashboardLayout());
        layout.setUserId("admin");
        layout.setLayoutJson(layoutJson);
        return dashboardLayoutRepository.save(layout);
    }

    public DashboardLayout getLayout() {
        return dashboardLayoutRepository.findFirstByUserId("admin").orElse(null);
    }

    public List<Widget> getAllWidgets() { return widgetRepository.findAll(); }

    public Widget createWidget(Widget w) { return widgetRepository.save(w); }

    public Widget updateWidget(Long id, Widget d) {
        Widget w = widgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Widget not found: " + id));
        w.setTitle(d.getTitle()); w.setWidgetType(d.getWidgetType());
        w.setConfigurationJson(d.getConfigurationJson());
        w.setPositionX(d.getPositionX()); w.setPositionY(d.getPositionY());
        w.setWidth(d.getWidth()); w.setHeight(d.getHeight());
        return widgetRepository.save(w);
    }

    public void deleteWidget(Long id) { widgetRepository.deleteById(id); }
}
