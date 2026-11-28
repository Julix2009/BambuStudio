#ifndef slic3r_HyprStatus_hpp_
#define slic3r_HyprStatus_hpp_

#include <string>

namespace Slic3r { namespace GUI {

// Script that posts the selected printer's values to the start page (hypr.js).
// Empty if there is no device manager yet.
std::string hypr_status_script();

}} // namespace Slic3r::GUI

#endif
