"""UCLA dining locations we ingest menus for.

This list must match the seed rows in supabase/migrations. `slug` is our stable
key; `source_url` is where UCLA publishes that hall's menu.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class Hall:
    slug: str
    name: str
    source_url: str
    is_residential: bool = True


RESIDENTIAL_HALLS: tuple[Hall, ...] = (
    Hall("bruin-plate", "Bruin Plate", "https://dining.ucla.edu/bruin-plate/"),
    Hall("de-neve", "De Neve Dining", "https://dining.ucla.edu/de-neve-dining/"),
    Hall("epicuria-covel", "Epicuria at Covel", "https://dining.ucla.edu/epicuria-at-covel/"),
    # UCLA's URL slug for Feast is "spice-kitchen"; this is not a typo.
    Hall("feast-rieber", "Feast at Rieber", "https://dining.ucla.edu/spice-kitchen/"),
)

# quick service places have one all day menu on the same page layout
# (bruin bowl isn't here because it doesn't post a menu)
QUICK_SERVICE: tuple[Hall, ...] = (
    Hall("bruin-cafe", "Bruin Café", "https://dining.ucla.edu/bruin-cafe/", False),
    Hall("cafe-1919", "Café 1919", "https://dining.ucla.edu/cafe-1919/", False),
    Hall("epicuria-ackerman", "Epicuria at Ackerman", "https://dining.ucla.edu/epicuria-at-ackerman/", False),
    Hall("rendezvous", "Rendezvous", "https://dining.ucla.edu/rendezvous/", False),
    Hall("the-drey", "The Drey", "https://dining.ucla.edu/the-drey/", False),
    Hall("the-study", "The Study at Hedrick", "https://dining.ucla.edu/the-study-at-hedrick/", False),
)

DINING_HALLS: tuple[Hall, ...] = RESIDENTIAL_HALLS + QUICK_SERVICE
