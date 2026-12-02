#include "CITNCGate.h"
#include "Components/BoxComponent.h"
#include "Components/StaticMeshComponent.h"
#include "GameFramework/Character.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "UObject/ConstructorHelpers.h"

ACITNCGate::ACITNCGate()
{
    PrimaryActorTick.bCanEverTick = true;

    Root = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
    SetRootComponent(Root);

    static ConstructorHelpers::FObjectFinder<UStaticMesh> CubeMesh(TEXT("/Engine/BasicShapes/Cube.Cube"));

    auto MakePart = [&](const FName& Name, FVector Loc, FVector Scale, FLinearColor Color, USceneComponent* Parent = nullptr) {
        UStaticMeshComponent* Comp = CreateDefaultSubobject<UStaticMeshComponent>(Name);
        Comp->SetupAttachment(Parent ? Parent : Root);
        if (CubeMesh.Succeeded()) Comp->SetStaticMesh(CubeMesh.Object);
        Comp->SetRelativeLocation(Loc);
        Comp->SetRelativeScale3D(Scale);
        if (UMaterialInstanceDynamic* Mat = Comp->CreateAndSetMaterialInstanceDynamic(0))
        {
            Mat->SetVectorParameterValue(TEXT("BaseColor"), Color);
        }
        return Comp;
    };

    const FLinearColor Cream(0.92f, 0.90f, 0.85f);
    const FLinearColor Teal(0.04f, 0.35f, 0.47f);
    const FLinearColor Red(0.85f, 0.15f, 0.15f);

    // Twin gate pillars (10.5m apart -> 1050 UU)
    MakePart(TEXT("PillarLeft"), FVector(0, -525, 260), FVector(1.1f, 1.1f, 5.2f), Cream);
    MakePart(TEXT("PillarRight"), FVector(0, 525, 260), FVector(1.1f, 1.1f, 5.2f), Cream);
    MakePart(TEXT("ArchBanner"), FVector(0, 0, 565), FVector(0.55f, 11.8f, 1.35f), Teal);

    // Guard booth next to left pillar
    MakePart(TEXT("GuardBooth"), FVector(0, -760, 145), FVector(2.6f, 2.8f, 2.9f), Cream);
    MakePart(TEXT("GuardRoof"), FVector(0, -760, 295), FVector(3.1f, 3.3f, 0.25f), Teal);

    // Animated boom barrier pivot
    BarrierPivot = CreateDefaultSubobject<USceneComponent>(TEXT("BarrierPivot"));
    BarrierPivot->SetupAttachment(Root);
    BarrierPivot->SetRelativeLocation(FVector(0, -455, 115));

    MakePart(TEXT("BarrierArm"), FVector(0, 445, 0), FVector(0.14f, 8.9f, 0.14f), Red, BarrierPivot);

    // Overlap trigger
    TriggerBox = CreateDefaultSubobject<UBoxComponent>(TEXT("TriggerBox"));
    TriggerBox->SetupAttachment(Root);
    TriggerBox->SetBoxExtent(FVector(800.f, 700.f, 300.f));
    TriggerBox->SetRelativeLocation(FVector(0, 0, 150));
}

void ACITNCGate::BeginPlay()
{
    Super::BeginPlay();
    TriggerBox->OnComponentBeginOverlap.AddDynamic(this, &ACITNCGate::OnOverlapBegin);
    TriggerBox->OnComponentEndOverlap.AddDynamic(this, &ACITNCGate::OnOverlapEnd);
}

void ACITNCGate::OnOverlapBegin(UPrimitiveComponent*, AActor* OtherActor, UPrimitiveComponent*, int32, bool, const FHitResult&)
{
    if (Cast<ACharacter>(OtherActor)) bPlayerNear = true;
}

void ACITNCGate::OnOverlapEnd(UPrimitiveComponent*, AActor* OtherActor, UPrimitiveComponent*, int32)
{
    if (Cast<ACharacter>(OtherActor))
    {
        bPlayerNear = false;
        bManualOverride = false;
    }
}

void ACITNCGate::ToggleGate()
{
    bManualOverride = true;
    bManualOpen = !(OpenAlpha > 0.5f);
}

void ACITNCGate::Tick(float DeltaTime)
{
    Super::Tick(DeltaTime);
    const bool bShouldOpen = bManualOverride ? bManualOpen : bPlayerNear;
    const float Target = bShouldOpen ? 1.0f : 0.0f;
    OpenAlpha = FMath::FInterpTo(OpenAlpha, Target, DeltaTime, 4.5f);
    BarrierPivot->SetRelativeRotation(FRotator(0.f, 0.f, OpenAlpha * 80.f));
}
