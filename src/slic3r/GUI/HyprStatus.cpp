#include "HyprStatus.hpp"

#include <cmath>
#include <nlohmann/json.hpp>

#include "GUI_App.hpp"
#include "DeviceManager.hpp"
#include "DeviceCore/DevBed.h"
#include "DeviceCore/DevExtruderSystem.h"
#include "DeviceCore/DevFilaSystem.h"
#include "DeviceCore/DevManager.h"

namespace Slic3r { namespace GUI {

std::string hypr_status_script()
{
    DeviceManager *manager = wxGetApp().getDeviceManager();
    if (!manager)
        return {};

    nlohmann::json msg;
    msg["command"]   = "hypr_status";
    msg["connected"] = false;
    msg["name"]      = "";
    msg["ready"]     = wxGetApp().hypr_ready(); // repeats hypr_ready for a page that loaded late

    if (MachineObject *obj = manager->get_selected_machine()) {
        msg["name"] = obj->get_dev_name();
        if (obj->is_connected()) {
            msg["connected"] = true;
            msg["printing"]  = obj->is_in_printing();
            msg["percent"]   = obj->mc_print_percent;

            nlohmann::json nozzles = nlohmann::json::array();
            if (auto *extruders = obj->GetExtderSystem())
                for (int i = 0; i < extruders->GetTotalExtderCount(); ++i)
                    nozzles.push_back(extruders->GetNozzleTempCurrent(i));
            msg["nozzles"] = nozzles;
            msg["bed"]     = obj->GetBed() ? static_cast<int>(std::lround(obj->GetBed()->GetBedTemp())) : 0;

            int humidity = -1;
            if (auto fila = obj->GetFilaSystem())
                for (const auto &ams : fila->GetAmsList())
                    if (ams.second) { humidity = ams.second->GetHumidityPercent(); break; }
            msg["humidity"] = humidity;
        }
    }

    // dump() escapes the printer name, so it is safe inside the script
    return "window.postMessage(" + msg.dump(-1, ' ', true, nlohmann::json::error_handler_t::replace) + ")";
}

}} // namespace Slic3r::GUI
